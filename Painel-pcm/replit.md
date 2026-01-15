# PCM Production Plan Filter System

## Overview

A client-side web application for PCM (Production Control Management) that replaces Excel-based workflows for generating material request documents. The system allows users to paste production plan data and filter it by specific OP (Order Production) numbers without any data inference or cross-referencing - purely literal text matching.

The application is designed to be fast, visually professional, and focused on a single task: filtering production plan rows by exact OP matches and displaying results in a print-ready format.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state, React useState for local state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for smooth transitions
- **Build Tool**: Vite with custom Replit plugins for development

### Backend Architecture
- **Runtime**: Node.js with Express
- **Purpose**: Minimal - serves static files and provides health check endpoint
- **Data Processing**: All data processing happens client-side in the browser
- **No Database Required**: The application is stateless; data is processed in-memory from user input

### Key Design Decisions

1. **Client-Side Only Processing**
   - Problem: Need fast, responsive filtering of production data
   - Solution: All parsing and filtering logic runs in the browser via custom React hook (`useProcessor`)
   - Rationale: Eliminates network latency, keeps data local, simpler architecture

2. **TSV/Tab-Separated Parsing**
   - Problem: Users paste data directly from Excel
   - Solution: Parse text assuming tab-separated values with flexible header detection
   - The parser maps Portuguese column names to internal schema keys

3. **Exact Match Filtering Only**
   - Problem: System must not infer or cross-reference data
   - Solution: Simple Set-based lookup for OP filtering - only exact string matches

4. **Print-Ready Output**
   - Problem: Output needs to be printed for material requests
   - Solution: CSS print styles with `no-print` class for UI elements

### Project Structure
```
client/src/
├── pages/          # Page components (Dashboard, not-found)
├── components/ui/  # shadcn/ui components
├── hooks/          # Custom hooks (useProcessor for data parsing)
├── lib/            # Utilities (cn, queryClient)

server/
├── index.ts        # Express server entry
├── routes.ts       # API routes (minimal - just health check)
├── static.ts       # Static file serving for production

shared/
├── schema.ts       # TypeScript types for production data
├── routes.ts       # API route definitions with Zod schemas
```

### Data Schema
Production rows contain: pedido, op, entregaProgramada, entrega, cliente, codProduto, setor, descricao, observacao, quantidade

## External Dependencies

### UI Components
- **Radix UI**: Full suite of accessible primitives (dialog, dropdown, tabs, etc.)
- **shadcn/ui**: Pre-styled component library built on Radix
- **Lucide React**: Icon library

### Development & Build
- **Vite**: Development server and production bundling
- **esbuild**: Server-side bundling for production
- **TypeScript**: Type safety across client and server

### Database (Not Currently Used)
- **Drizzle ORM**: Schema defined but database not required for current functionality
- **PostgreSQL**: Configured via `DATABASE_URL` if database features are added later
- Schema exists in `shared/schema.ts` for type consistency

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **tailwind-merge**: Intelligent class merging

### Fonts
- **Outfit**: Display font (headings)
- **Inter**: Body font (text)