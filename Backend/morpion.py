# ============================================================
# Morpion : logique de jeu côté serveur
# ------------------------------------------------------------
# Le serveur fait autorité : il valide chaque coup (tour, case libre),
# détecte la victoire ou le match nul et tient les scores. Les clients
# ne font qu'afficher l'état qu'il leur envoie, ils ne peuvent pas
# tricher en envoyant un plateau modifié.
# ============================================================

# Les 8 alignements gagnants (cases numérotées de 0 à 8, ligne par ligne).
LINES = (
    (0, 1, 2), (3, 4, 5), (6, 7, 8),
    (0, 3, 6), (1, 4, 7), (2, 5, 8),
    (0, 4, 8), (2, 4, 6),
)

# Le créateur de la room (admin) joue X, celui qui la rejoint joue O.
MARKS = {"admin": "X", "user": "O"}


def otherMark(mark):
    return "O" if mark == "X" else "X"


# Renvoie (symbole gagnant, cases gagnantes), ou (None, None).
def findWinner(board):
    for line in LINES:
        a, b, c = line

        if board[a] is not None and board[a] == board[b] == board[c]:
            return board[a], list(line)

    return None, None


# État complet d'une série de manches entre deux joueurs.
def newGame():
    return {
        "board": [None] * 9,
        "turn": "X",
        "starter": "X",
        "winner": None,  # "X", "O", "draw" ou None tant que la manche continue
        "line": None,  # cases de l'alignement gagnant
        "scores": {"X": 0, "O": 0, "draw": 0},
        "round": 1,
    }


# Manche suivante : plateau vide, le premier joueur alterne, scores gardés.
def startNextRound(game):
    game["starter"] = otherMark(game["starter"])
    game["turn"] = game["starter"]
    game["board"] = [None] * 9
    game["winner"] = None
    game["line"] = None
    game["round"] += 1


# Applique le coup de `mark` sur la case `cell`.
# Renvoie None si le coup est accepté, sinon la raison du refus.
def playMove(game, mark, cell):
    if game["winner"] is not None:
        return "roundOver"

    if game["turn"] != mark:
        return "notYourTurn"

    # bool est un sous-type de int en Python : True ne doit pas valoir 1.
    if not isinstance(cell, int) or isinstance(cell, bool) or not 0 <= cell <= 8:
        return "invalidCell"

    if game["board"][cell] is not None:
        return "cellTaken"

    game["board"][cell] = mark

    winner, line = findWinner(game["board"])

    if winner is not None:
        game["winner"] = winner
        game["line"] = line
        game["scores"][winner] += 1

    elif all(square is not None for square in game["board"]):
        game["winner"] = "draw"
        game["scores"]["draw"] += 1

    else:
        game["turn"] = otherMark(mark)

    return None
