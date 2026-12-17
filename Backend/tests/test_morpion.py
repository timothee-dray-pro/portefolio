# Tests unitaires de la logique du Morpion (sans réseau).
# Lancer depuis Backend/ : python -m unittest discover -s tests -v

import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import morpion  # noqa: E402


class MorpionLogicTest(unittest.TestCase):

    def test_detecte_chaque_alignement(self):
        for line in morpion.LINES:
            board = [None] * 9
            for cell in line:
                board[cell] = "O"
            self.assertEqual(morpion.findWinner(board), ("O", list(line)))

    def test_pas_de_gagnant_sur_plateau_vide(self):
        self.assertEqual(morpion.findWinner([None] * 9), (None, None))

    def test_victoire_met_a_jour_les_scores(self):
        game = morpion.newGame()
        for mark, cell in [("X", 0), ("O", 3), ("X", 1), ("O", 4), ("X", 2)]:
            self.assertIsNone(morpion.playMove(game, mark, cell))
        self.assertEqual(game["winner"], "X")
        self.assertEqual(game["line"], [0, 1, 2])
        self.assertEqual(game["scores"], {"X": 1, "O": 0, "draw": 0})

    def test_match_nul(self):
        game = morpion.newGame()
        # X O X / X O O / O X X : aucun alignement
        for mark, cell in [("X", 0), ("O", 1), ("X", 2), ("O", 4), ("X", 3),
                           ("O", 5), ("X", 7), ("O", 6), ("X", 8)]:
            self.assertIsNone(morpion.playMove(game, mark, cell))
        self.assertEqual(game["winner"], "draw")
        self.assertEqual(game["scores"]["draw"], 1)

    def test_coups_refuses(self):
        game = morpion.newGame()
        self.assertEqual(morpion.playMove(game, "O", 0), "notYourTurn")
        for bad in (-1, 9, "4", 4.0, None, True):
            self.assertEqual(morpion.playMove(game, "X", bad), "invalidCell")
        self.assertIsNone(morpion.playMove(game, "X", 4))
        self.assertEqual(morpion.playMove(game, "O", 4), "cellTaken")

    def test_plus_de_coup_apres_la_fin(self):
        game = morpion.newGame()
        for mark, cell in [("X", 0), ("O", 3), ("X", 1), ("O", 4), ("X", 2)]:
            morpion.playMove(game, mark, cell)
        self.assertEqual(morpion.playMove(game, "O", 5), "roundOver")

    def test_manche_suivante_alterne_le_premier_joueur(self):
        game = morpion.newGame()
        game["scores"]["X"] = 2
        morpion.startNextRound(game)
        self.assertEqual((game["turn"], game["starter"], game["round"]), ("O", "O", 2))
        self.assertEqual(game["board"], [None] * 9)
        self.assertEqual(game["scores"]["X"], 2)  # les scores sont gardés
        morpion.startNextRound(game)
        self.assertEqual(game["turn"], "X")


if __name__ == "__main__":
    unittest.main()
