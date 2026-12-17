# Tests d'intégration : le vrai serveur sur un port libre, de vrais clients
# WebSocket. Lancer depuis Backend/ : python -m unittest discover -s tests -v

import asyncio
import json
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from websockets.asyncio.client import connect  # noqa: E402
from websockets.exceptions import ConnectionClosed, InvalidStatus  # noqa: E402

import main  # noqa: E402

TIMEOUT = 2


class ServerTestCase(unittest.IsolatedAsyncioTestCase):

    async def asyncSetUp(self):
        main.users.clear()
        main.rooms.clear()
        # 127.0.0.1 et non localhost : avec le port 0, localhost ouvrirait
        # deux sockets (IPv4 et IPv6) sur deux ports différents.
        self.server = await main.createServer("127.0.0.1", 0)
        self.url = f"ws://127.0.0.1:{self.server.sockets[0].getsockname()[1]}"

    async def asyncTearDown(self):
        self.server.close()
        await self.server.wait_closed()

    # ---------- utilitaires ----------

    async def player(self, **options):
        ws = await connect(self.url, **options)
        self.addAsyncCleanup(ws.close)
        welcome = await self.recv(ws)
        self.assertTrue(welcome["result"])
        self.assertIn("userId", welcome)
        return ws

    async def recv(self, ws):
        return json.loads(await asyncio.wait_for(ws.recv(), TIMEOUT))

    async def send(self, ws, payload):
        await ws.send(json.dumps(payload))

    async def createMorpion(self, ws):
        await self.send(ws, {"type": "room", "room": {"type": "create", "id": None, "game": "morpion"}})
        created = await self.recv(ws)
        self.assertEqual((created["result"], created["role"]), (True, "admin"))
        state = await self.recv(ws)
        self.assertEqual((state["type"], state["status"], state["opponent"]), ("morpionState", "waiting", False))
        return created["roomId"]

    async def joinMorpion(self, ws, code):
        await self.send(ws, {"type": "room", "room": {"type": "join", "id": code, "game": "morpion"}})
        return await self.recv(ws)

    async def startedPair(self):
        host, guest = await self.player(), await self.player()
        code = await self.createMorpion(host)
        joined = await self.joinMorpion(guest, code)
        self.assertEqual((joined["result"], joined["role"]), (True, "user"))
        hostState, guestState = await self.recv(host), await self.recv(guest)
        return host, guest, hostState, guestState

    async def move(self, ws, cell):
        await self.send(ws, {"type": "morpion", "action": "move", "cell": cell})

    # ---------- Morpion ----------

    async def test_partie_complete_a_deux(self):
        host, guest, hostState, guestState = await self.startedPair()
        self.assertEqual((hostState["you"], guestState["you"]), ("X", "O"))
        self.assertEqual(hostState["notice"], "opponentJoined")
        self.assertEqual((hostState["status"], hostState["turn"]), ("playing", "X"))

        for ws, cell in [(host, 0), (guest, 3), (host, 1), (guest, 4), (host, 2)]:
            await self.move(ws, cell)
            states = [await self.recv(host), await self.recv(guest)]
            self.assertEqual(states[0]["board"], states[1]["board"])

        final = states[1]
        self.assertEqual((final["status"], final["winner"], final["line"]), ("finished", "X", [0, 1, 2]))
        self.assertEqual(final["scores"], {"X": 1, "O": 0, "draw": 0})

        # Manche suivante : c'est O qui commence, les scores sont gardés.
        await self.send(guest, {"type": "morpion", "action": "rematch"})
        nextRound = await self.recv(host)
        await self.recv(guest)
        self.assertEqual((nextRound["status"], nextRound["turn"], nextRound["round"]), ("playing", "O", 2))
        self.assertEqual(nextRound["board"], [None] * 9)
        self.assertEqual(nextRound["scores"]["X"], 1)

    async def test_coups_refuses_et_resynchronisation(self):
        host, guest, _, _ = await self.startedPair()

        # Pas son tour : erreur, puis l'état réel pour resynchroniser.
        await self.move(guest, 4)
        self.assertEqual(await self.recv(guest), {"type": "morpionError", "reason": "notYourTurn"})
        self.assertEqual((await self.recv(guest))["board"], [None] * 9)

        await self.move(host, 4)
        await self.recv(host), await self.recv(guest)

        await self.move(guest, 4)
        self.assertEqual((await self.recv(guest))["reason"], "cellTaken")
        await self.recv(guest)

        await self.move(guest, "4")
        self.assertEqual((await self.recv(guest))["reason"], "invalidCell")
        await self.recv(guest)

        # Manche suivante refusée tant que la manche n'est pas finie.
        await self.send(host, {"type": "morpion", "action": "rematch"})
        self.assertEqual((await self.recv(host))["reason"], "roundNotOver")

    async def test_depart_de_l_adversaire(self):
        host, guest, _, _ = await self.startedPair()
        await self.move(host, 0)
        await self.recv(host), await self.recv(guest)

        # L'hôte se déconnecte : l'invité devient l'hôte (X) et attend.
        await host.close()
        state = await self.recv(guest)
        self.assertEqual(state["notice"], "opponentLeft")
        self.assertEqual((state["status"], state["role"], state["you"]), ("waiting", "admin", "X"))
        self.assertEqual(state["board"], [None] * 9)

        # Un nouveau joueur peut rejoindre la même partie.
        newcomer = await self.player()
        joined = await self.joinMorpion(newcomer, state["roomId"])
        self.assertTrue(joined["result"])
        self.assertEqual((await self.recv(guest))["status"], "playing")

    async def test_quitter_volontairement(self):
        host, guest, _, _ = await self.startedPair()
        await self.send(guest, {"type": "room", "room": {"type": "leave", "id": None}})
        self.assertEqual(await self.recv(guest), {"type": "leftRoom", "result": True})
        self.assertEqual((await self.recv(host))["notice"], "opponentLeft")
        self.assertEqual(len(main.rooms), 1)

        await self.send(host, {"type": "room", "room": {"type": "leave", "id": None}})
        await self.recv(host)
        self.assertEqual(main.rooms, [])  # room vide supprimée

    async def test_code_d_un_autre_jeu_refuse(self):
        host, guest = await self.player(), await self.player()
        await self.send(host, {"type": "room", "room": {"type": "create", "id": None}})
        code = (await self.recv(host))["roomId"]
        joined = await self.joinMorpion(guest, code)
        self.assertFalse(joined["result"])

    async def test_codes_uniques(self):
        main.rooms.extend({"id": f"{n:04d}", "players": {}} for n in range(10000) if n != 1234)
        self.assertEqual(main.newRoomCode(), "1234")

    # ---------- Puissance 4 : protocole inchangé ----------

    async def test_puissance4_inchange(self):
        host, guest = await self.player(), await self.player()
        await self.send(host, {"type": "room", "room": {"type": "create", "id": None}})
        created = await self.recv(host)
        self.assertEqual((created["result"], created["role"]), (True, "admin"))

        await self.send(guest, {"type": "room", "room": {"type": "join", "id": created["roomId"]}})
        self.assertEqual((await self.recv(guest))["role"], "user")
        self.assertEqual((await self.recv(host))["type"], "userJoined")
        for ws in (host, guest):
            self.assertEqual((await self.recv(ws))["type"], "ready")
            self.assertEqual((await self.recv(ws))["type"], "color")

        await self.send(host, {"type": "game", "instruction": "start"})
        for ws in (host, guest):
            self.assertEqual((await self.recv(ws))["type"], "playing")

        await self.send(host, {"type": "game", "instruction": "move", "column": 3})
        for ws in (host, guest):
            self.assertEqual(await self.recv(ws), {"type": "move", "column": 3, "color": 1})

    # ---------- Sécurité et hébergement ----------

    async def test_origine_non_autorisee_refusee(self):
        with self.assertRaises(InvalidStatus) as refused:
            await connect(self.url, origin="https://site-malveillant.example")
        self.assertEqual(refused.exception.response.status_code, 403)

        allowed = await self.player(origin="http://localhost:3001")
        self.assertIsNotNone(allowed)

    async def test_healthz(self):
        port = self.server.sockets[0].getsockname()[1]
        reader, writer = await asyncio.open_connection("127.0.0.1", port)
        writer.write(b"GET /healthz HTTP/1.1\r\nHost: test\r\n\r\n")
        response = (await asyncio.wait_for(reader.read(1024), TIMEOUT)).decode()
        writer.close()
        self.assertTrue(response.startswith("HTTP/1.1 200"))
        self.assertIn("Access-Control-Allow-Origin: *", response)

    async def test_limite_de_debit(self):
        ws = await self.player()
        for _ in range(main.MAX_MESSAGES_PER_SECOND + 5):
            await self.send(ws, {"type": "morpion", "action": "move", "cell": 0})
        with self.assertRaises(ConnectionClosed) as closed:
            while True:
                await self.recv(ws)
        self.assertEqual(closed.exception.rcvd.code, 1008)

    async def test_json_malforme_ne_fait_pas_planter_le_serveur(self):
        for payload in ['"type"', "[1, 2]", "pas du json", '{"type": "room", "room": "x"}']:
            ws = await self.player()
            await ws.send(payload)
            with self.assertRaises(ConnectionClosed):
                await self.recv(ws)
        # Le serveur accepte toujours de nouveaux joueurs.
        await self.createMorpion(await self.player())


if __name__ == "__main__":
    unittest.main()
