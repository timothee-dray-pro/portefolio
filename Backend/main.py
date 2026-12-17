import asyncio
import collections
import http
import json
import os
import secrets
import signal
import time
import uuid

import websockets
from websockets.asyncio.server import serve

import morpion

# ============================================================
# Configuration : variables d'environnement, valeurs locales par défaut
# ============================================================

# "localhost" en local ; chez l'hébergeur, HOST=0.0.0.0 et PORT fourni.
HOST = os.environ.get("HOST", "localhost")
PORT = int(os.environ.get("PORT", "8765"))

# Sites autorisés à ouvrir une connexion depuis un navigateur (en-tête
# Origin) : un autre site ne peut pas utiliser le serveur à l'insu de ses
# visiteurs. None accepte les clients sans en-tête Origin (scripts,
# tests) : un navigateur en envoie toujours un.
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "ALLOWED_ORIGINS",
        "http://localhost:3001,http://127.0.0.1:3001"
    ).split(",")
    if origin.strip() != ""
] + [None]

MAX_CLIENTS = 200  # connexions simultanées au maximum
MAX_MESSAGE_SIZE = 4096  # octets : nos messages en font quelques dizaines
MAX_MESSAGES_PER_SECOND = 20  # au-delà, le client est déconnecté

GAMES = ("powerfour", "morpion")

users = []
rooms = []


# Code de room aléatoire à 4 chiffres, unique parmi les rooms ouvertes.
# (Calculé avant à partir de len(rooms) : dès qu'une room était supprimée,
# le code suivant pouvait être celui d'une room encore ouverte.)
def newRoomCode():
    usedCodes = {room["id"] for room in rooms}

    while True:
        code = f"{secrets.randbelow(10000):04d}"

        if code not in usedCodes:
            return code


async def sendMessage(userId, message):
    client = getClientOfUserId(userId)

    # Le client peut avoir disparu entre-temps (déconnexion brutale) :
    # on n'envoie que si on l'a retrouvé, sans faire planter le handler.
    if client == "":
        return

    try:
        await client.send(message)
    except websockets.exceptions.ConnectionClosed:
        pass


# Envoie un même message aux deux joueurs d'une room (s'ils existent).
async def broadcastToRoom(room, message):
    adminId = room["players"].get("admin")
    memberId = room["players"].get("user")

    if adminId is not None:
        await sendMessage(adminId, message)

    if memberId is not None:
        await sendMessage(memberId, message)


def getUserIdOfClient(client):
    result = ""

    for user in users:
        if user["client"] == client:
            result = user["id"]

    return result


def getClientOfUserId(userId):
    result = ""

    for user in users:
        if user["id"] == userId:
            result = user["client"]

    return result


# Renvoie la room contenant ce joueur (admin OU user), ou None s'il n'est dans aucune.
# Utilitaire central pour retrouver la room d'un userId sans redupliquer la boucle.
def getRoomOfUser(userId):
    result = None

    for room in rooms:
        if userId in room["players"].values():
            result = room

    return result


# Même chose, mais seulement si la room est une partie du jeu demandé
# (un message du Puissance 4 ne doit pas agir sur une room de Morpion).
def getGameRoomOfUser(userId, game):
    room = getRoomOfUser(userId)

    if room is None or room.get("game", "powerfour") != game:
        return None

    return room


# ---------- Morpion : le serveur envoie l'état complet ----------

# Vue de la partie pour un joueur : son symbole, son rôle, et tout ce qu'il
# faut pour afficher le plateau. Envoyer l'état complet (et pas seulement
# le dernier coup) garde les deux écrans synchronisés quoi qu'il arrive.
def morpionView(room, role):
    game = room["morpion"]

    return {
        "type": "morpionState",
        "roomId": room["id"],
        "role": role,
        "you": morpion.MARKS[role],
        "opponent": len(room["players"]) == 2,
        "status": room["status"],  # waiting, playing ou finished
        "board": game["board"],
        "turn": game["turn"],
        "winner": game["winner"],
        "line": game["line"],
        "scores": game["scores"],
        "round": game["round"],
    }


# Envoie à chaque joueur de la room sa propre vue de la partie.
# `notice` signale un événement à afficher (adversaire arrivé ou parti).
async def sendMorpionState(room, notice=None):
    for role, playerId in room["players"].items():
        view = morpionView(room, role)

        if notice is not None:
            view["notice"] = notice

        await sendMessage(playerId, json.dumps(view))


async def sendMorpionError(userId, reason):
    await sendMessage(
        userId,
        json.dumps({"type": "morpionError", "reason": reason})
    )


# Un joueur quitte une room de Morpion : celui qui reste devient l'hôte
# (il joue X), la série repart de zéro et il attend un nouvel adversaire.
# Renvoie False si la room est vide et doit être supprimée.
async def morpionPlayerLeaving(room, userId):
    remainingIds = [
        playerId for playerId in room["players"].values()
        if playerId != userId
    ]

    if len(remainingIds) == 0:
        return False

    room["players"] = {"admin": remainingIds[0]}
    room["status"] = "waiting"
    room["morpion"] = morpion.newGame()

    await sendMorpionState(room, "opponentLeft")

    return True


# Gère le départ d'un joueur d'une room (déconnexion OU leave volontaire) :
# promotion de l'admin, retour en "waiting", notification de l'autre joueur,
# suppression de la room si elle devient vide.
# Ne touche PAS à la liste users (le joueur peut rester connecté).
async def handlePlayerLeaving(userId):
    global rooms

    remainingRooms = []

    for room in rooms:
        players = room["players"]

        if room.get("game") == "morpion":
            if userId not in players.values():
                remainingRooms.append(room)

            elif await morpionPlayerLeaving(room, userId):
                remainingRooms.append(room)

            continue

        if players.get("admin") == userId:

            if "user" in players:
                newAdminId = players["user"]

                room["players"] = {
                    "admin": newAdminId
                }

                room["status"] = "waiting"
                room["turn"] = 1
                # Le promu garde la couleur qu'il avait en tant que user :
                # on bascule les couleurs stockées pour rester cohérent.
                room["adminColor"] = room["userColor"]
                room["userColor"] = 2 if room["adminColor"] == 1 else 1

                await sendMessage(
                    newAdminId,
                    json.dumps({
                        "type": "adminLeft",
                        "role": "admin",
                        "message": "L'admin a quitté la partie, tu es maintenant admin",
                    })
                )

                remainingRooms.append(room)

        elif players.get("user") == userId:

            adminId = players.get("admin")

            room["players"] = {
                "admin": adminId
            }

            room["status"] = "waiting"
            room["turn"] = 1

            if adminId is not None:
                await sendMessage(
                    adminId,
                    json.dumps({
                        "type": "userLeft",
                        "message": "L'autre joueur a quitté la partie",
                    })
                )

            remainingRooms.append(room)

        else:
            remainingRooms.append(room)

    rooms[:] = remainingRooms


# Retire un joueur suite à une déconnexion : on le sort de la room
# (via handlePlayerLeaving) PUIS de la liste des users connectés.
async def removeUser(userId):
    global users

    await handlePlayerLeaving(userId)

    users[:] = [
        user for user in users
        if user["id"] != userId
    ]


async def handler(client):
    print("Client connecté")

    userId = str(uuid.uuid4())

    users.append({
        "client": client,
        "id": userId,
    })

    await sendMessage(
        userId,
        json.dumps({
            "result": True,
            "userId": userId
        })
    )

    # Horodatage des messages de la dernière seconde (limite de débit).
    recentMessages = collections.deque()

    try:
        async for message in client:
            # Un client qui inonde le serveur est déconnecté (1008 = violation
            # de politique) : protège la boucle commune à tous les joueurs.
            now = time.monotonic()
            recentMessages.append(now)

            while now - recentMessages[0] > 1:
                recentMessages.popleft()

            if len(recentMessages) > MAX_MESSAGES_PER_SECOND:
                await client.close(1008, "Too many messages")
                break

            # Un message non-JSON ne doit pas faire tomber la connexion serveur.
            try:
                data = json.loads(message)
            except json.JSONDecodeError:
                await client.close()
                continue

            # Un JSON valide mais qui n'est pas un objet ("type", [1, 2]...)
            # ferait planter les tests ci-dessous : on le refuse aussi.
            if not isinstance(data, dict) or "type" not in data:
                await client.close()
                continue

            match data["type"]:

                case "room":

                    if (
                        not isinstance(data.get("room"), dict)
                        or "type" not in data["room"]
                        or "id" not in data["room"]
                    ):
                        await client.close()
                        continue

                    room = data["room"]

                    # Jeu de la room : Puissance 4 par défaut (ancien protocole).
                    game = room.get("game", "powerfour")

                    if game not in GAMES:
                        await sendMessage(
                            userId,
                            json.dumps({
                                "result": False,
                                "reason": "Unknown game"
                            })
                        )
                        continue

                    if room["type"] == "create":

                        if len(rooms) > 9999:
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "result": False,
                                    "reason": "Too many rooms already created"
                                })
                            )

                        elif any(
                            userId in existingRoom["players"].values()
                            for existingRoom in rooms
                        ):
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "result": False,
                                    "reason": "Player is already in another room"
                                })
                            )

                        elif game == "morpion":
                            code = newRoomCode()

                            newRoom = {
                                "id": code,
                                "game": "morpion",
                                "players": {
                                    "admin": userId
                                },
                                "status": "waiting",
                                "morpion": morpion.newGame()
                            }

                            rooms.append(newRoom)

                            await sendMessage(
                                userId,
                                json.dumps({
                                    "role": "admin",
                                    "result": True,
                                    "roomId": code
                                })
                            )

                            await sendMorpionState(newRoom)

                        else:
                            code = newRoomCode()

                            newRoom = {
                                "id": code,
                                "game": "powerfour",
                                "players": {
                                    "admin": userId
                                },
                                "status": "waiting",
                                "turn": 1,
                                "adminColor": 1,
                                "userColor": 2
                            }

                            rooms.append(newRoom)

                            await sendMessage(
                                userId,
                                json.dumps({
                                    "role": "admin",
                                    "result": True,
                                    "roomId": code,
                                    "room": newRoom
                                })
                            )

                    elif room["type"] == "join":

                        # Un joueur déjà dans une room ne peut pas en rejoindre une autre.
                        if getRoomOfUser(userId) is not None:
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "result": False,
                                    "reason": "Player is already in another room"
                                })
                            )
                            continue

                        result = False
                        index = 0
                        joinedRoom = None

                        while index < len(rooms) and not result:
                            existingRoom = rooms[index]

                            # Même code ET même jeu : un code de Morpion ne
                            # permet pas d'entrer dans une partie de Puissance 4.
                            if (
                                existingRoom["id"] == room["id"]
                                and existingRoom.get("game", "powerfour") == game
                                and len(existingRoom["players"]) < 2
                            ):
                                existingRoom["players"]["user"] = userId
                                result = True
                                joinedRoom = existingRoom

                            index += 1

                        if result and game == "morpion":
                            # Deux joueurs : la série démarre tout de suite,
                            # X (l'hôte) commence la première manche.
                            joinedRoom["status"] = "playing"
                            joinedRoom["morpion"] = morpion.newGame()

                            await sendMessage(
                                userId,
                                json.dumps({
                                    "role": "user",
                                    "result": True,
                                    "roomId": joinedRoom["id"]
                                })
                            )

                            await sendMorpionState(joinedRoom, "opponentJoined")

                        elif result:
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "role": "user",
                                    "result": True,
                                    "room": joinedRoom
                                })
                            )

                            adminId = joinedRoom["players"].get("admin")

                            if adminId is not None:
                                await sendMessage(
                                    adminId,
                                    json.dumps({
                                        "type": "userJoined",
                                        "message": "Un autre joueur a rejoint la partie",
                                        "room": joinedRoom
                                    })
                                )

                            # La room est complète : passage en "ready" pour les deux.
                            joinedRoom["status"] = "ready"

                            await broadcastToRoom(
                                joinedRoom,
                                json.dumps({"type": "ready"})
                            )

                            # On synchronise immédiatement les couleurs stockées
                            # (par défaut admin=1/user=2, ou le dernier choix de
                            # l'admin) : sans cet envoi, les deux clients
                            # resteraient sur leur couleur locale par défaut.
                            await broadcastToRoom(
                                joinedRoom,
                                json.dumps({
                                    "type": "color",
                                    "adminColor": joinedRoom["adminColor"],
                                    "userColor": joinedRoom["userColor"]
                                })
                            )

                        else:
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "result": False,
                                    "reason": "Room's id doesnt match"
                                })
                            )

                    elif room["type"] == "leave":

                        await handlePlayerLeaving(userId)

                        await sendMessage(
                            userId,
                            json.dumps({
                                "type": "leftRoom",
                                "result": True
                            })
                        )

                    elif room["type"] == "color":

                        # Seul l'admin peut attribuer les couleurs, et uniquement
                        # hors partie (waiting ou ready).
                        currentRoom = getGameRoomOfUser(userId, "powerfour")

                        if (
                            currentRoom is None
                            or currentRoom["players"].get("admin") != userId
                        ):
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "result": False,
                                    "reason": "Only admin can choose colors"
                                })
                            )
                            continue

                        if currentRoom["status"] == "playing":
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "result": False,
                                    "reason": "Cannot change colors during a game"
                                })
                            )
                            continue

                        # La couleur doit être 1 ou 2, rien d'autre.
                        adminColor = room.get("color")

                        if adminColor not in (1, 2):
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "result": False,
                                    "reason": "Invalid color"
                                })
                            )
                            continue

                        userColor = 2 if adminColor == 1 else 1

                        # On STOCKE les couleurs : le serveur en a besoin pour
                        # valider les tours (savoir qui joue quelle couleur).
                        currentRoom["adminColor"] = adminColor
                        currentRoom["userColor"] = userColor

                        await broadcastToRoom(
                            currentRoom,
                            json.dumps({
                                "type": "color",
                                "adminColor": adminColor,
                                "userColor": userColor
                            })
                        )

                    else:
                        await sendMessage(
                            userId,
                            json.dumps({
                                "result": False
                            })
                        )

                case "game":

                    if "instruction" not in data:
                        await client.close()
                        continue

                    if data["instruction"] == "start":

                        # Seul l'admin peut lancer (ou relancer) la partie,
                        # et seulement si la room est complète.
                        currentRoom = getGameRoomOfUser(userId, "powerfour")

                        if (
                            currentRoom is None
                            or currentRoom["players"].get("admin") != userId
                        ):
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "result": False,
                                    "reason": "Only admin can start the game"
                                })
                            )
                            continue

                        if len(currentRoom["players"]) < 2:
                            await sendMessage(
                                userId,
                                json.dumps({
                                    "result": False,
                                    "reason": "Room is not full"
                                })
                            )
                            continue

                        currentRoom["status"] = "playing"
                        currentRoom["turn"] = 1  # le jaune (1) commence

                        # "playing" sert aussi de relance : les clients
                        # réinitialisent leur grille en le recevant.
                        await broadcastToRoom(
                            currentRoom,
                            json.dumps({"type": "playing"})
                        )

                    elif data["instruction"] == "finished":

                        # Un client signale la fin de la partie (win/draw détecté
                        # de son côté) : la room repasse en "ready" pour permettre
                        # le changement de couleurs et la relance.
                        # Idempotent : les deux joueurs peuvent l'envoyer.
                        currentRoom = getGameRoomOfUser(userId, "powerfour")

                        if currentRoom is None:
                            continue

                        if currentRoom["status"] == "playing":
                            currentRoom["status"] = "ready"
                            currentRoom["turn"] = 1

                    elif data["instruction"] == "move":

                        # Un coup = juste un numéro de colonne.
                        currentRoom = getGameRoomOfUser(userId, "powerfour")

                        if currentRoom is None:
                            continue

                        if currentRoom["status"] != "playing":
                            continue  # pas de coup hors partie

                        # La colonne doit être un entier valide (0 à 6).
                        column = data.get("column")

                        if not isinstance(column, int) or column < 0 or column > 6:
                            continue

                        # Couleur du joueur qui envoie, selon son rôle dans la room.
                        if currentRoom["players"].get("admin") == userId:
                            playerColor = currentRoom["adminColor"]
                        else:
                            playerColor = currentRoom["userColor"]

                        # Validation du TOUR uniquement : la couleur qui joue doit
                        # correspondre au tour courant. (La validité du coup - colonne
                        # jouable - est vérifiée par le client.)
                        if currentRoom["turn"] != playerColor:
                            continue  # pas son tour, on ignore

                        # On alterne le tour et on diffuse le coup aux deux joueurs.
                        currentRoom["turn"] = 2 if playerColor == 1 else 1

                        await broadcastToRoom(
                            currentRoom,
                            json.dumps({
                                "type": "move",
                                "column": column,
                                "color": playerColor
                            })
                        )

                case "morpion":

                    # Coup ou manche suivante dans une partie de Morpion.
                    currentRoom = getGameRoomOfUser(userId, "morpion")

                    if currentRoom is None:
                        await sendMorpionError(userId, "notInRoom")
                        continue

                    morpionGame = currentRoom["morpion"]
                    role = (
                        "admin"
                        if currentRoom["players"].get("admin") == userId
                        else "user"
                    )
                    action = data.get("action")

                    if action == "move":

                        if currentRoom["status"] != "playing":
                            reason = "notPlaying"
                        else:
                            reason = morpion.playMove(
                                morpionGame,
                                morpion.MARKS[role],
                                data.get("cell")
                            )

                        if reason is not None:
                            # Coup refusé : on prévient le joueur et on lui
                            # renvoie l'état réel pour resynchroniser son écran.
                            await sendMorpionError(userId, reason)
                            await sendMessage(
                                userId,
                                json.dumps(morpionView(currentRoom, role))
                            )
                            continue

                        if morpionGame["winner"] is not None:
                            currentRoom["status"] = "finished"

                        await sendMorpionState(currentRoom)

                    elif action == "rematch":

                        # Manche suivante : seulement une fois la manche finie,
                        # sinon un joueur pourrait effacer une partie perdue.
                        if currentRoom["status"] != "finished":
                            await sendMorpionError(userId, "roundNotOver")
                            continue

                        morpion.startNextRound(morpionGame)
                        currentRoom["status"] = "playing"

                        await sendMorpionState(currentRoom)

                    else:
                        await sendMorpionError(userId, "unknownAction")

                case _:
                    await client.close()

    except websockets.exceptions.ConnectionClosed:
        print("Client déconnecté")

    finally:
        print(
            "Client retiré, clients restants :",
            len(users) - 1
        )

        await removeUser(userId)


# Requêtes HTTP reçues avant l'ouverture d'un WebSocket.
# - /healthz : l'hébergeur vérifie que le serveur répond ; le site l'appelle
#   aussi pour réveiller le serveur s'il est en veille.
# - Au-delà de MAX_CLIENTS connexions, on refuse poliment (503).
def processRequest(connection, request):
    if request.path == "/healthz":
        response = connection.respond(http.HTTPStatus.OK, "OK\n")
        response.headers["Access-Control-Allow-Origin"] = "*"
        return response

    if len(users) >= MAX_CLIENTS:
        return connection.respond(
            http.HTTPStatus.SERVICE_UNAVAILABLE,
            "Server is full\n"
        )

    return None


# Serveur configuré (utilisé aussi par les tests, sur un port libre).
def createServer(host, port):
    return serve(
        handler,
        host,
        port,
        process_request=processRequest,
        origins=ALLOWED_ORIGINS,
        max_size=MAX_MESSAGE_SIZE,
    )


async def main():
    async with createServer(HOST, PORT) as server:
        # L'hébergeur envoie SIGTERM avant d'arrêter ou de redéployer le
        # serveur : on ferme proprement les connexions au lieu de les couper.
        # (Pas de signaux Unix sous Windows : on s'en passe en local.)
        try:
            asyncio.get_running_loop().add_signal_handler(
                signal.SIGTERM,
                server.close
            )
        except NotImplementedError:
            pass

        print(f"Serveur lancé sur ws://{HOST}:{PORT}", flush=True)

        await server.wait_closed()

    print("Arrêt du serveur...", flush=True)


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("Arrêt du serveur...")