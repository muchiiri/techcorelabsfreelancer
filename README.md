# TechCore Labs - CRM & Landing Page

A modern, full-stack CRM application with an integrated landing page built with React, TypeScript, and Supabase.

## 🚀 Features

### Landing Page
- Modern, responsive design with Tailwind CSS
- Hero section with call-to-action
- Services showcase
- Contact form integration
- SEO optimized

### CRM System
- **Client Management**: Add, edit, and manage client information
- **Project Management**: Track projects with status, budgets, and timelines
- **Quote Management**: Create and manage quotes with line items and calculations
- **Invoice Management**: Generate invoices from quotes or standalone
- **Receipt Management**: Track payments and receipts
- **User Authentication**: Secure admin access with role-based permissions
- **Dashboard Analytics**: Visual insights into business metrics

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **State Management**: React Context API
- **Form Handling**: React Hook Form with Zod validation
- **Charts**: Recharts
- **Icons**: Lucide React
- **Deployment**: Netlify

## 📁 Project Structure

```
src/
├── components/
│   ├── admin/           # CRM admin components
│   │   ├── ClientForm.tsx
│   │   ├── ProjectForm.tsx
│   │   ├── QuoteForm.tsx
│   │   ├── InvoiceForm.tsx
│   │   └── ReceiptForm.tsx
│   ├── landing/         # Landing page components
│   └── ui/              # Reusable UI components (shadcn/ui)
├── contexts/            # React contexts
│   ├── AuthContext.tsx
│   └── CRMContext.tsx
├── layouts/             # Layout components
│   ├── AdminLayout.tsx
│   └── LandingLayout.tsx
├── lib/                 # Utilities and configurations
│   ├── supabase.ts      # Supabase client configuration
│   └── utils.ts
├── pages/               # Page components
│   ├── admin/           # CRM pages
│   └── landing/         # Landing pages
├── services/            # API services
│   └── database.ts      # Database operations
└── types/               # TypeScript type definitions

supabase/
├── migrations/          # Database migrations
└── config.toml          # Supabase configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account (for database)
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <YOUR_GIT_URL>
   cd techcorelabs-site-crm
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Set up Supabase database**
   
   Option A: Using Supabase CLI (Recommended)
   ```bash
   # Install Supabase CLI
   npm install -g supabase
   
   # Initialize Supabase
   supabase init
   
   # Start local development
   supabase start
   
   # Run migrations
   supabase db reset
   ```
   
   Option B: Manual setup
   - Create a new Supabase project
   - Run the SQL migrations from `supabase/migrations/` in your Supabase SQL editor
   - Update your `.env` file with the project credentials

5. **Start the development server**
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:8086`

## 🔐 Authentication

### Default Admin Credentials
- **Email**: `admin@techcore.com`
- **Password**: `admin123`

### User Roles
- **superadmin**: Full system access
- **admin**: CRM access and management
- **user**: Limited access

## 📊 Database Schema

The application uses the following main entities:

- **Users**: System users with role-based access
- **Clients**: Customer information and contacts
- **Projects**: Client projects with status tracking
- **Quotes**: Price quotes with line items
- **Invoices**: Billing documents linked to quotes/projects
- **Receipts**: Payment records for invoices

All entities include automatic ID generation, timestamps, and proper relationships.

## 🚀 Deployment

### Netlify Deployment

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   - Connect your GitHub repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `dist`
   - Add environment variables in Netlify dashboard

3. **Environment Variables for Production**
   ```env
   VITE_SUPABASE_URL=your_production_supabase_url
   VITE_SUPABASE_ANON_KEY=your_production_supabase_anon_key
   VITE_APP_ENV=production
   ```

### Manual Deployment

```bash
# Build for production
npm run build

# Preview the build
npm run preview

# Deploy the dist/ folder to your hosting provider
```

## 🧪 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript checks

### Code Style

- ESLint for code linting
- TypeScript for type safety
- Prettier for code formatting (recommended)
- Conventional commits for commit messages

## 🔧 Configuration

### Supabase Configuration

The project includes:
- Database migrations with proper constraints
- Row Level Security (RLS) policies
- Automatic ID generation for quotes, invoices, and receipts
- Optimized indexes for performance

### Vite Configuration

Custom Vite configuration for:
- TypeScript support
- Path aliases
- Environment variable handling
- Build optimization

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact: admin@techcore.com

## 🔄 Changelog

### v1.0.0
- Initial release with full CRM functionality
- Landing page integration
- Supabase database integration
- Authentication system
- Responsive design
- Quote, Invoice, and Receipt management

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/ab100ca3-383d-4361-9520-0fa1afef9393) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
