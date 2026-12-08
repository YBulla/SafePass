
import os
import secrets
import string

from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)

CORS(
    app,
    resources={
        r"/gerar": {
            "origins": [
                "https://safepass-2.onrender.com"
            ]
        }
    },
    methods=["POST", "OPTIONS"],
    allow_headers=["Content-Type"]
)


def gerar_senha(
    tamanho=16,
    maiusculas=True,
    minusculas=True,
    numeros=True,
    simbolos=True
):
    grupos = []

    if maiusculas:
        grupos.append(string.ascii_uppercase)

    if minusculas:
        grupos.append(string.ascii_lowercase)

    if numeros:
        grupos.append(string.digits)

    if simbolos:
        grupos.append("!@#$%&*_-")

    if not grupos:
        raise ValueError("Selecione pelo menos um tipo de caractere.")

    if tamanho < max(4, len(grupos)) or tamanho > 64:
        raise ValueError("Escolha um tamanho entre 4 e 64 caracteres.")

    senha = [secrets.choice(grupo) for grupo in grupos]
    todos = "".join(grupos)

    while len(senha) < tamanho:
        senha.append(secrets.choice(todos))

    secrets.SystemRandom().shuffle(senha)

    return "".join(senha)


@app.route("/")
def inicio():
    return "SafePass API funcionando!"


@app.route("/gerar", methods=["POST"])
def gerar():
    dados = request.get_json(silent=True) or {}

    try:
        senha = gerar_senha(
            tamanho=int(dados.get("tamanho", 16)),
            maiusculas=dados.get("maiusculas", True),
            minusculas=dados.get("minusculas", True),
            numeros=dados.get("numeros", True),
            simbolos=dados.get("simbolos", True)
        )

        return jsonify({"senha": senha})

    except (ValueError, TypeError) as erro:
        return jsonify({"erro": str(erro)}), 400


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.environ.get("PORT", 10000))
    )
