from sqlalchemy import create_all, Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine
import datetime
import os

Base = declarative_base()

class Detection(Base):
    __tablename__ = 'detections'
    id = Column(Integer, primary_key=True)
    camera_id = Column(String(50))
    label = Column(String(50))
    confidence = Column(Float)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    box_data = Column(Text) # JSON string of [x1, y1, x2, y2]
    snapshot_path = Column(String(255))

class SystemLog(Base):
    __tablename__ = 'system_logs'
    id = Column(Integer, primary_key=True)
    level = Column(String(10))
    message = Column(Text)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

# Database Setup
DB_PATH = "core/data/db/garuda.db"
os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
engine = create_engine(f"sqlite:///{DB_PATH}")
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    Base.metadata.create_all(bind=engine)
    print(f"Database initialized at {DB_PATH}")

if __name__ == "__main__":
    init_db()
