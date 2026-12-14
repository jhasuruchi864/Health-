import os
import uuid
from datetime import date
from flask import Blueprint, request, jsonify, current_app, send_from_directory
from flask_login import login_required, current_user
from werkzeug.utils import secure_filename

from app.extensions import db
from app.models import MedicalDocument

vault_bp = Blueprint("vault", __name__)
ALLOWED_EXTENSIONS = {"pdf", "png", "jpg", "jpeg", "webp", "txt"}


def _allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def _serialize(doc: MedicalDocument) -> dict:
    return {
        "id": doc.id,
        "title": doc.title,
        "category": doc.category,
        "original_filename": doc.original_filename,
        "mime_type": doc.mime_type,
        "file_size_bytes": doc.file_size_bytes,
        "document_date": doc.document_date.isoformat() if doc.document_date else None,
        "notes": doc.notes,
        "created_at": doc.created_at.isoformat(),
    }


@vault_bp.route("", methods=["GET"])
@login_required
def list_documents():
    q = (request.args.get("q") or "").strip()
    category = (request.args.get("category") or "").strip().lower()

    query = MedicalDocument.query.filter_by(user_id=current_user.id)
    if category:
        query = query.filter_by(category=category)
    if q:
        query = query.filter(MedicalDocument.title.ilike(f"%{q}%"))

    docs = query.order_by(MedicalDocument.created_at.desc()).all()
    return jsonify({"documents": [_serialize(d) for d in docs]}), 200


@vault_bp.route("", methods=["POST"])
@login_required
def upload_document():
    if "file" not in request.files:
        return jsonify({"error": "No file provided."}), 400

    file = request.files["file"]
    if not file.filename or not _allowed_file(file.filename):
        return jsonify({"error": "Unsupported or missing file type."}), 400

    title = (request.form.get("title") or file.filename).strip()
    category = (request.form.get("category") or "other").strip().lower()
    original_name = secure_filename(file.filename)
    ext = original_name.rsplit(".", 1)[1].lower()
    stored_name = f"{current_user.id}_{uuid.uuid4().hex}.{ext}"

    save_path = os.path.join(current_app.config["UPLOAD_FOLDER"], stored_name)
    file.save(save_path)
    file_size = os.path.getsize(save_path)

    doc_date = None
    if request.form.get("document_date"):
        try:
            doc_date = date.fromisoformat(request.form["document_date"])
        except ValueError:
            pass

    doc = MedicalDocument(
        user_id=current_user.id,
        title=title,
        category=category,
        original_filename=original_name,
        stored_filename=stored_name,
        mime_type=file.mimetype or "application/octet-stream",
        file_size_bytes=file_size,
        document_date=doc_date,
        notes=request.form.get("notes"),
    )
    db.session.add(doc)
    db.session.commit()
    return jsonify({"document": _serialize(doc)}), 201


@vault_bp.route("/<int:doc_id>/download", methods=["GET"])
@login_required
def download_document(doc_id: int):
    doc = MedicalDocument.query.filter_by(id=doc_id, user_id=current_user.id).first()
    if not doc:
        return jsonify({"error": "Document not found."}), 404

    return send_from_directory(
        current_app.config["UPLOAD_FOLDER"],
        doc.stored_filename,
        as_attachment=True,
        download_name=doc.original_filename,
    )


@vault_bp.route("/<int:doc_id>", methods=["DELETE"])
@login_required
def delete_document(doc_id: int):
    doc = MedicalDocument.query.filter_by(id=doc_id, user_id=current_user.id).first()
    if not doc:
        return jsonify({"error": "Document not found."}), 404

    file_path = os.path.join(current_app.config["UPLOAD_FOLDER"], doc.stored_filename)
    if os.path.exists(file_path):
        os.remove(file_path)

    db.session.delete(doc)
    db.session.commit()
    return jsonify({"message": "Document deleted."}), 200
