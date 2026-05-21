"""
Backend Flask - Bitácora de Observaciones Astronómicas
API REST para registrar y consultar objetos celestes observados
"""

import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient, DESCENDING
from bson import ObjectId
from datetime import datetime

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

MONGO_URI = os.environ.get("MONGO_URI", "mongodb://app_user:AppSecret2026!@db:27017/astronomia_db")

client = MongoClient(MONGO_URI)
db     = client["astronomia_db"]
col    = db["observaciones"]


def serializar(doc):
    doc["_id"] = str(doc["_id"])
    for campo in ["fecha_observacion", "fecha_registro"]:
        if isinstance(doc.get(campo), datetime):
            doc[campo] = doc[campo].isoformat()
    return doc


# ─── Health ──────────────────────────────────────────────────
@app.route("/api/health", methods=["GET"])
def health():
    try:
        client.admin.command("ping")
        mongo_ok = True
    except Exception:
        mongo_ok = False
    return jsonify({
        "status": "ok",
        "backend": "Flask funcionando",
        "mongodb": "conectado" if mongo_ok else "sin conexión"
    })


# ─── Estadísticas ────────────────────────────────────────────
@app.route("/api/observaciones/stats", methods=["GET"])
def stats():
    total    = col.count_documents({})
    pipeline = [{"$group": {
        "_id": None,
        "avg_seeing": {"$avg": "$seeing"},
        "tipos":      {"$addToSet": "$tipo"},
        "objetos":    {"$addToSet": "$objeto"}
    }}]
    r = list(col.aggregate(pipeline))

    por_tipo = {}
    for tipo in ["planeta", "nebulosa", "cumulo_globular", "galaxia", "luna", "cometa", "estrella", "otro"]:
        por_tipo[tipo] = col.count_documents({"tipo": tipo})

    return jsonify({
        "total":          total,
        "por_tipo":       por_tipo,
        "seeing_promedio": round(r[0]["avg_seeing"], 1) if r else 0,
        "objetos_unicos": len(r[0]["objetos"]) if r else 0
    })


# ─── Listar observaciones ────────────────────────────────────
@app.route("/api/observaciones", methods=["GET"])
def listar():
    tipo = request.args.get("tipo")
    query = {}
    if tipo and tipo != "todos":
        query["tipo"] = tipo
    obs = list(col.find(query).sort("fecha_observacion", DESCENDING))
    return jsonify([serializar(o) for o in obs])


# ─── Registrar observación ───────────────────────────────────
@app.route("/api/observaciones", methods=["POST"])
def registrar():
    data = request.get_json()

    for campo in ["objeto", "tipo", "instrumento", "ubicacion", "seeing"]:
        if not data.get(campo):
            return jsonify({"error": f"El campo '{campo}' es obligatorio"}), 400

    nueva = {
        "objeto":            data["objeto"],
        "tipo":              data["tipo"],
        "constelacion":      data.get("constelacion", ""),
        "ra":                data.get("ra", ""),
        "dec":               data.get("dec", ""),
        "magnitud":          float(data["magnitud"]) if data.get("magnitud") else None,
        "instrumento":       data["instrumento"],
        "aumento":           data.get("aumento", ""),
        "condiciones_cielo": data.get("condiciones_cielo", "bueno"),
        "seeing":            int(data["seeing"]),
        "transparencia":     int(data.get("transparencia", 3)),
        "ubicacion":         data["ubicacion"],
        "altitud_m":         int(data["altitud_m"]) if data.get("altitud_m") else 0,
        "notas":             data.get("notas", ""),
        "fecha_observacion": datetime.fromisoformat(data["fecha_observacion"]) if data.get("fecha_observacion") else datetime.utcnow(),
        "fecha_registro":    datetime.utcnow()
    }

    res = col.insert_one(nueva)
    nueva["_id"]               = str(res.inserted_id)
    nueva["fecha_observacion"] = nueva["fecha_observacion"].isoformat()
    nueva["fecha_registro"]    = nueva["fecha_registro"].isoformat()
    return jsonify(nueva), 201


# ─── Eliminar observación ────────────────────────────────────
@app.route("/api/observaciones/<id>", methods=["DELETE"])
def eliminar(id):
    res = col.delete_one({"_id": ObjectId(id)})
    if res.deleted_count == 0:
        return jsonify({"error": "Observación no encontrada"}), 404
    return jsonify({"mensaje": "Observación eliminada correctamente"})


if __name__ == "__main__":
    print("🌌 Bitácora Astronómica - Backend Flask en puerto 5000...")
    app.run(host="0.0.0.0", port=5000, debug=True)
