# Cargo Pulse

Real-time freight logistics tracking and analytics platform with WebSocket-powered live updates.

## Architecture

**Backend (Node.js + Express + SQLite + Socket.IO)**
- RESTful API with JWT authentication
- SQLite database with comprehensive schema
- Real-time tracking simulation engine
- WebSocket server for live shipment updates
- Analytics engine with KPI calculations
- Carrier performance metrics

**Frontend (React + Vite)**
- Modern, premium UI with animations
- Real-time WebSocket integration
- Dashboard with analytics panels
- Shipment creation and tracking
- Live event timeline with coordinates

## Features

✅ **User Authentication** - JWT-based secure auth  
✅ **Shipment Management** - Create, track, and monitor freight  
✅ **Real-time Updates** - Live tracking via WebSocket  
✅ **Analytics Dashboard** - KPIs, charts, and insights  
✅ **Multi-carrier Support** - FedEx, UPS, DHL, Maersk, etc.  
✅ **Carrier Performance** - Reliability scoring and metrics  
✅ **Event Timeline** - Complete tracking history with coordinates  
✅ **Cost Estimation** - Simple freight cost calculator  

## Tech Stack

- **Backend**: Node.js, Express, better-sqlite3, Socket.IO, JWT, bcrypt
- **Frontend**: React 18, Vite, Socket.IO Client
- **Database**: SQLite with indexed tables
- **Real-time**: WebSocket bidirectional communication

## Installation

```bash
npm install
```

## Development

```bash
# Run both server and client
npm run dev

# Or run separately:
npm run server  # Backend on :5000
npm run client  # Frontend on :5173
```

## Database Schema

- **users** - Authentication and company info
- **shipments** - Core freight tracking data
- **tracking_events** - Granular location/status history
- **analytics_snapshots** - Daily KPI aggregates
- **carrier_performance** - Reliability metrics

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Sign in

### Shipments
- `GET /api/shipments` - List shipments (with filters)
- `GET /api/shipments/:id` - Get shipment + events
- `POST /api/shipments` - Create shipment
- `PATCH /api/shipments/:id/status` - Update status

### Analytics
- `GET /api/analytics/dashboard` - Overview KPIs
- `GET /api/analytics/costs` - Cost estimates

### Carriers
- `GET /api/carriers/performance` - Metrics
- `GET /api/carriers/list` - Supported carriers

## WebSocket Events

**Client → Server:**
- `subscribe_shipment` - Watch a shipment
- `unsubscribe_shipment` - Stop watching

**Server → Client:**
- `tracking_update` - Real-time location/status change

## Production Deployment

1. Set environment variables in `.env`
2. Build frontend: `npm run build`
3. Serve `dist/` via Express or CDN
4. Use PostgreSQL/MySQL instead of SQLite
5. Add SSL/TLS for WebSocket security
6. Implement rate limiting and CORS policies

## License

MIT
