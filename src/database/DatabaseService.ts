import * as SQLite from 'expo-sqlite';
import { Trip, RoutePoint, TripStats } from '../types';

class DatabaseService {
  private db: SQLite.SQLiteDatabase | null = null;

  constructor() {
    try {
      this.db = SQLite.openDatabaseSync('tracksphere.db');
    } catch (error) {
      console.error('Failed to open database:', error);
    }
  }

  private getDb(): SQLite.SQLiteDatabase {
    if (!this.db) {
      this.db = SQLite.openDatabaseSync('tracksphere.db');
    }
    return this.db;
  }

  /**
   * Initializes the database tables and indexes if they do not exist.
   */
  public async initializeDatabase(): Promise<void> {
    const db = this.getDb();
    
    // Create tables in a transaction
    await db.execAsync(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS "Trip" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "startTime" TEXT NOT NULL,
        "endTime" TEXT,
        "totalDistance" REAL NOT NULL DEFAULT 0.0,
        "avgSpeed" REAL NOT NULL DEFAULT 0.0,
        "maxSpeed" REAL NOT NULL DEFAULT 0.0,
        "duration" INTEGER NOT NULL DEFAULT 0,
        "pointCount" INTEGER NOT NULL DEFAULT 0,
        "createdAt" TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS "RoutePoint" (
        "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
        "tripId" TEXT NOT NULL,
        "latitude" REAL NOT NULL,
        "longitude" REAL NOT NULL,
        "speed" REAL NOT NULL,
        "accuracy" REAL NOT NULL,
        "timestamp" TEXT NOT NULL,
        FOREIGN KEY ("tripId") REFERENCES "Trip" ("id") ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS "RoutePoint_tripId_idx" ON "RoutePoint" ("tripId");
      CREATE INDEX IF NOT EXISTS "RoutePoint_timestamp_idx" ON "RoutePoint" ("timestamp");
    `);
  }

  /**
   * Creates a new trip entry in the database.
   */
  public async createTrip(id: string, startTime: number): Promise<void> {
    const db = this.getDb();
    const startTimeStr = new Date(startTime).toISOString();
    const createdAtStr = new Date().toISOString();

    await db.runAsync(
      `INSERT INTO "Trip" (id, startTime, endTime, totalDistance, avgSpeed, maxSpeed, duration, pointCount, createdAt) 
       VALUES (?, ?, NULL, 0.0, 0.0, 0.0, 0, 0, ?)`,
      [id, startTimeStr, createdAtStr]
    );
  }

  /**
   * Finishes an active trip, updating its final stats and end time.
   */
  public async finishTrip(
    id: string,
    endTime: number,
    stats: TripStats
  ): Promise<void> {
    const db = this.getDb();
    const endTimeStr = new Date(endTime).toISOString();

    await db.runAsync(
      `UPDATE "Trip" 
       SET endTime = ?, totalDistance = ?, avgSpeed = ?, maxSpeed = ?, duration = ?, pointCount = ? 
       WHERE id = ?`,
      [
        endTimeStr,
        stats.totalDistance,
        stats.avgSpeed,
        stats.maxSpeed,
        stats.duration,
        stats.pointCount,
        id,
      ]
    );
  }

  /**
   * Inserts a single route point.
   */
  public async insertRoutePoint(
    tripId: string,
    point: { latitude: number; longitude: number; speed: number; accuracy: number; timestamp: number }
  ): Promise<void> {
    const db = this.getDb();
    const timestampStr = new Date(point.timestamp).toISOString();

    await db.runAsync(
      `INSERT INTO "RoutePoint" (tripId, latitude, longitude, speed, accuracy, timestamp) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [tripId, point.latitude, point.longitude, point.speed, point.accuracy, timestampStr]
    );
  }

  /**
   * Inserts multiple route points in a single transaction for high performance.
   */
  public async insertRoutePointsBatch(
    tripId: string,
    points: Array<{ latitude: number; longitude: number; speed: number; accuracy: number; timestamp: number }>
  ): Promise<void> {
    if (points.length === 0) return;

    const db = this.getDb();
    
    // We execute inside a manual SQLite transaction
    await db.withTransactionAsync(async () => {
      const statement = await db.prepareAsync(
        `INSERT INTO "RoutePoint" (tripId, latitude, longitude, speed, accuracy, timestamp) 
         VALUES (?, ?, ?, ?, ?, ?)`
      );

      try {
        for (const pt of points) {
          const timestampStr = new Date(pt.timestamp).toISOString();
          await statement.executeAsync([
            tripId,
            pt.latitude,
            pt.longitude,
            pt.speed,
            pt.accuracy,
            timestampStr,
          ]);
        }
      } finally {
        await statement.finalizeAsync();
      }
    });
  }

  /**
   * Fetches all trips from the database, ordered by start time descending.
   */
  public async getTrips(limit: number = 100, offset: number = 0, searchQuery?: string): Promise<Trip[]> {
    const db = this.getDb();
    
    let query = `SELECT * FROM "Trip"`;
    const params: any[] = [];

    if (searchQuery && searchQuery.trim() !== '') {
      // Basic text search over dates (since they are stored as strings) or we just fetch and let users search
      query += ` WHERE startTime LIKE ? OR endTime LIKE ?`;
      const searchWildcard = `%${searchQuery}%`;
      params.push(searchWildcard, searchWildcard);
    }

    query += ` ORDER BY startTime DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const rows = await db.getAllAsync<any>(query, params);

    return rows.map((row) => ({
      id: row.id,
      startTime: new Date(row.startTime).getTime(),
      endTime: row.endTime ? new Date(row.endTime).getTime() : null,
      totalDistance: row.totalDistance,
      avgSpeed: row.avgSpeed,
      maxSpeed: row.maxSpeed,
      duration: row.duration,
      pointCount: row.pointCount,
      createdAt: new Date(row.createdAt).getTime(),
    }));
  }

  /**
   * Fetches a single trip by ID.
   */
  public async getTripById(id: string): Promise<Trip | null> {
    const db = this.getDb();
    const row = await db.getFirstAsync<any>(`SELECT * FROM "Trip" WHERE id = ?`, [id]);

    if (!row) return null;

    return {
      id: row.id,
      startTime: new Date(row.startTime).getTime(),
      endTime: row.endTime ? new Date(row.endTime).getTime() : null,
      totalDistance: row.totalDistance,
      avgSpeed: row.avgSpeed,
      maxSpeed: row.maxSpeed,
      duration: row.duration,
      pointCount: row.pointCount,
      createdAt: new Date(row.createdAt).getTime(),
    };
  }

  /**
   * Fetches all route points for a given trip, ordered by timestamp ascending.
   */
  public async getRoutePoints(tripId: string): Promise<RoutePoint[]> {
    const db = this.getDb();
    const rows = await db.getAllAsync<any>(
      `SELECT * FROM "RoutePoint" WHERE tripId = ? ORDER BY timestamp ASC`,
      [tripId]
    );

    return rows.map((row) => ({
      id: row.id,
      tripId: row.tripId,
      latitude: row.latitude,
      longitude: row.longitude,
      speed: row.speed,
      accuracy: row.accuracy,
      timestamp: new Date(row.timestamp).getTime(),
    }));
  }

  /**
   * Deletes a trip and its cascaded route points.
   */
  public async deleteTrip(id: string): Promise<void> {
    const db = this.getDb();
    await db.runAsync(`DELETE FROM "Trip" WHERE id = ?`, [id]);
  }
}

export const databaseService = new DatabaseService();
