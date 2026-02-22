import { Hono } from 'hono';
import { cors } from 'hono/cors';

// Define types for our data structures
interface Stadium {
  id: number;
  name: string;
  team: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  opened_year: number;
  total_cost: number;
  public_subsidy: number;
  policy_note: string;
}

interface TeamStats {
  stadium_id: number;
  year: number;
  wins: number;
  losses: number;
}

interface StadiumWithROI extends Stadium {
  total_wins: number;
  public_cost_per_win: number | null;
}

// Cloudflare Worker environment bindings
interface Env {
  DB: D1Database;
}

const app = new Hono<{ Bindings: Env }>();

// CORS middleware - allow requests from any origin during development
app.use('/*', cors({
  origin: '*',
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
}));

// Health check endpoint
app.get('/api/health', (c) => {
  return c.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Get all stadiums with ROI calculations
app.get('/api/stadiums', async (c) => {
  try {
    const db = c.env.DB;

    // Query to get all stadiums with their total wins and calculate ROI
    const query = `
      SELECT
        s.*,
        COALESCE(SUM(ts.wins), 0) as total_wins
      FROM stadiums s
      LEFT JOIN team_stats ts ON s.id = ts.stadium_id
      GROUP BY s.id, s.name, s.team, s.city, s.state, s.latitude, s.longitude,
               s.opened_year, s.total_cost, s.public_subsidy, s.policy_note
      ORDER BY s.opened_year DESC
    `;

    const result = await db.prepare(query).all();

    if (!result.success) {
      throw new Error('Database query failed');
    }

    // Calculate ROI for each stadium
    const stadiumsWithROI: StadiumWithROI[] = result.results.map((row: any) => {
      const stadium = row as Stadium & { total_wins: number };

      // Calculate public cost per win (ROI metric)
      const publicCostPerWin = stadium.total_wins > 0
        ? stadium.public_subsidy / stadium.total_wins
        : null;

      return {
        ...stadium,
        public_cost_per_win: publicCostPerWin ? Math.round(publicCostPerWin * 100) / 100 : null
      };
    });

    return c.json({
      success: true,
      data: stadiumsWithROI,
      count: stadiumsWithROI.length
    });

  } catch (error) {
    console.error('Error fetching stadiums:', error);
    return c.json({
      success: false,
      error: 'Failed to fetch stadium data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Get individual stadium details with yearly breakdown
app.get('/api/stadium/:id', async (c) => {
  try {
    const stadiumId = parseInt(c.req.param('id'));

    if (isNaN(stadiumId)) {
      return c.json({
        success: false,
        error: 'Invalid stadium ID'
      }, 400);
    }

    const db = c.env.DB;

    // Get stadium basic info
    const stadiumQuery = `
      SELECT * FROM stadiums WHERE id = ?
    `;

    const stadiumResult = await db.prepare(stadiumQuery).bind(stadiumId).first();

    if (!stadiumResult) {
      return c.json({
        success: false,
        error: 'Stadium not found'
      }, 404);
    }

    // Get yearly stats for this stadium
    const statsQuery = `
      SELECT year, wins, losses
      FROM team_stats
      WHERE stadium_id = ?
      ORDER BY year ASC
    `;

    const statsResult = await db.prepare(statsQuery).bind(stadiumId).all();

    if (!statsResult.success) {
      throw new Error('Failed to fetch team stats');
    }

    const yearlyStats = statsResult.results as TeamStats[];
    const totalWins = yearlyStats.reduce((sum, stat) => sum + stat.wins, 0);
    const totalLosses = yearlyStats.reduce((sum, stat) => sum + stat.losses, 0);

    const stadium = stadiumResult as Stadium;
    const publicCostPerWin = totalWins > 0 ? stadium.public_subsidy / totalWins : null;

    return c.json({
      success: true,
      data: {
        ...stadium,
        total_wins: totalWins,
        total_losses: totalLosses,
        public_cost_per_win: publicCostPerWin ? Math.round(publicCostPerWin * 100) / 100 : null,
        yearly_stats: yearlyStats
      }
    });

  } catch (error) {
    console.error('Error fetching stadium details:', error);
    return c.json({
      success: false,
      error: 'Failed to fetch stadium details',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Get stadium rankings by various metrics
app.get('/api/rankings', async (c) => {
  try {
    const db = c.env.DB;
    const metric = c.req.query('metric') || 'roi'; // roi, subsidy, cost, wins

    let orderBy = '';
    switch (metric) {
      case 'subsidy':
        orderBy = 's.public_subsidy DESC';
        break;
      case 'cost':
        orderBy = 's.total_cost DESC';
        break;
      case 'wins':
        orderBy = 'total_wins DESC';
        break;
      case 'roi':
      default:
        orderBy = 'public_cost_per_win ASC'; // Lower cost per win is better
        break;
    }

    const query = `
      SELECT
        s.*,
        COALESCE(SUM(ts.wins), 0) as total_wins,
        CASE
          WHEN COALESCE(SUM(ts.wins), 0) > 0
          THEN ROUND(s.public_subsidy * 1.0 / SUM(ts.wins), 2)
          ELSE NULL
        END as public_cost_per_win
      FROM stadiums s
      LEFT JOIN team_stats ts ON s.id = ts.stadium_id
      GROUP BY s.id
      ORDER BY ${orderBy}
    `;

    const result = await db.prepare(query).all();

    if (!result.success) {
      throw new Error('Database query failed');
    }

    return c.json({
      success: true,
      data: result.results,
      metric: metric,
      count: result.results.length
    });

  } catch (error) {
    console.error('Error fetching rankings:', error);
    return c.json({
      success: false,
      error: 'Failed to fetch rankings',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, 500);
  }
});

// Export the worker
export default app;