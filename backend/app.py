from flask import Flask, request, jsonify
from models import db, Task, Comment
from schemas import comment_schema, comments_schema
from config import Config
from flask_cors import CORS

def create_app(config_object=Config):
    app = Flask(__name__)
    app.config.from_object(config_object)
    CORS(app)   # <--- enable CORS for all origins (dev only)
    db.init_app(app)


    with app.app_context():
        db.create_all()

    @app.post('/tasks')
    def create_task():
        data = request.get_json() or {}
        if not data.get('title'):
            return jsonify({'message': 'title is required'}), 400
        t = Task(title=data['title'])
        db.session.add(t)
        db.session.commit()
        return jsonify({'id': t.id, 'title': t.title}), 201

    # Create comment for a task
    @app.post('/tasks/<int:task_id>/comments')
    def add_comment(task_id):
      Task.query.get_or_404(task_id)
      data = request.get_json() or {}
      data['task_id'] = task_id
      errors = comment_schema.validate(data)
      if errors:
        return jsonify(errors), 400
      comment = Comment(task_id=task_id, author=data['author'], content=data['content'])
      db.session.add(comment)
      db.session.commit()
      return jsonify(comment_schema.dump(comment)), 201


# List comments for a task
    @app.get('/tasks/<int:task_id>/comments')
    def list_comments(task_id):
      Task.query.get_or_404(task_id)
      comments = Comment.query.filter_by(task_id=task_id).order_by(Comment.created_at.asc()).all()
      return jsonify(comments_schema.dump(comments)), 200


# Get single comment
    @app.get('/tasks/<int:task_id>/comments/<int:comment_id>')
    def get_comment(task_id, comment_id):
      Task.query.get_or_404(task_id)
      comment = Comment.query.filter_by(task_id=task_id, id=comment_id).first_or_404()
      return jsonify(comment_schema.dump(comment)), 200


# Update comment
    @app.put('/tasks/<int:task_id>/comments/<int:comment_id>')
    def update_comment(task_id, comment_id):
      Task.query.get_or_404(task_id)
      comment = Comment.query.filter_by(task_id=task_id, id=comment_id).first_or_404()
      data = request.get_json() or {}
      if 'author' in data:
        if not isinstance(data['author'], str) or not data['author'].strip():
            return jsonify({'author': ['Invalid']}), 400
        comment.author = data['author'].strip()
      if 'content' in data:
        if not isinstance(data['content'], str) or not data['content'].strip():
            return jsonify({'content': ['Invalid']}), 400
        comment.content = data['content'].strip()
      db.session.commit()
      return jsonify(comment_schema.dump(comment)), 200


# Delete comment
    @app.delete('/tasks/<int:task_id>/comments/<int:comment_id>')
    def delete_comment(task_id, comment_id):
      Task.query.get_or_404(task_id)
      comment = Comment.query.filter_by(task_id=task_id, id=comment_id).first_or_404()
      db.session.delete(comment)
      db.session.commit()
      return '', 204



    return app

if __name__ == "__main__":
    create_app().run(debug=True)