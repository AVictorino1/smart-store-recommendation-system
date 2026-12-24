import sqlite3

from app.database.init_db import DB_PATH

user_id = "70dba854-8ace-499c-a9ff-c563774b7153"

conn = sqlite3.connect(DB_PATH)
cursor = conn.cursor()

cursor.execute(
    """
    PRAGMA table_info(conversation_history);
    """
)

row = cursor.fetchall()
print(row)
conn.commit()
conn.close()

