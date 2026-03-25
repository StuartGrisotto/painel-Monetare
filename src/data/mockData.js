// â”€â”€ Dashboard â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const kpiCards = [
  { icon: "ðŸ’°", label: "Abertura",     value: "$55,450", qty:120, delta: "+12.06%", up: true  },
  { icon: "ðŸ ", label: "Em andamento",     value: "5,450", qty:5,  delta: "-02.08%", up: false },
  { icon: "ðŸ¢", label: "Aprovado",     value: "15,450", qty:8, delta: "+01.00%", up: true  },
  { icon: "âœ…", label: "Emitido",value: "25,450",qty:15,  delta: "+08.00%", up: true  },
];
export const emAndamentoGauge = {
  percent: 29,
  value: "R$ 14.821.151,23",
  count: 25,
};

export const monthlyRevenue = [
  { month: "Jan", value: 40 },
  { month: "Feb", value: 55 },
  { month: "Mar", value: 45 },
  { month: "Apr", value: 60 },
  { month: "May", value: 50 },
  { month: "Jun", value: 82, active: true },
  { month: "Jul", value: 65 },
  { month: "Aug", value: 70 },
  { month: "Sep", value: 58 },
  { month: "Oct", value: 48 },
  { month: "Nov", value: 62 },
  { month: "Dec", value: 55 },
];

export const saleReport = [
  { name: "Itau",    value: 15, color: "#f59e0b" },
  { name: "Santander",value: 13, color: "#6366f1" },
  { name: "BRB",     value: 46, color: "#003a5d" },
  { name: "Bradesco",          value: 26, color: "#e2e8f0" },
];

export const recentActivities = [
  { name: "Omar Khan",    action: "paid rent invoice",       id: "ES-3258X", time: "2 mins ago",  avatar: "OK", color: "#003a5d" },
  { name: "Lisa Park",    action: "submitted application",   id: "ES-4891B", time: "15 mins ago", avatar: "LP", color: "#6366f1" },
  { name: "Tom Reed",     action: "signed lease agreement",  id: "ES-7723C", time: "1 hr ago",    avatar: "TR", color: "#22c55e" },
  { name: "Maria Santos", action: "requested maintenance",   id: "ES-9012D", time: "3 hrs ago",   avatar: "MS", color: "#f59e0b" },
];

// â”€â”€ My Listing â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const listings = [
  { id: 1, title: "Luxury Penthouse Suite",  address: "123 Skyline Blvd, Manhattan",  type: "Sale",   price: "$1,250,000", beds: 3, baths: 2, sqft: "2,100", status: "Active",  img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400&q=80" },
  { id: 2, title: "Modern Studio Apartment", address: "45 West Ave, Brooklyn",         type: "Rent",   price: "$2,800/mo",  beds: 1, baths: 1, sqft: "620",   status: "Active",  img: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&q=80" },
  { id: 3, title: "Cozy Family Home",        address: "88 Oak Street, Queens",         type: "Sale",   price: "$875,000",   beds: 4, baths: 3, sqft: "1,850", status: "Pending", img: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=400&q=80" },
  { id: 4, title: "Downtown Loft",           address: "200 Canal St, SoHo",            type: "Rent",   price: "$3,500/mo",  beds: 2, baths: 1, sqft: "980",   status: "Active",  img: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=400&q=80" },
  { id: 5, title: "Suburban Villa",          address: "15 Garden Lane, New Jersey",    type: "Sale",   price: "$540,000",   beds: 5, baths: 4, sqft: "3,200", status: "Sold",    img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&q=80" },
  { id: 6, title: "Waterfront Condo",        address: "7 Harbor View, Jersey City",    type: "Rent",   price: "$4,200/mo",  beds: 2, baths: 2, sqft: "1,100", status: "Active",  img: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=400&q=80" },
];

// â”€â”€ Rent Applications â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const rentalApplications = [
  { id: "APP-001", name: "Marcus Johnson",  email: "marcus@email.com",  applied: "12 Jun 2024", time: "10:30 AM", price: "$1,200", property: "Modern Studio Apartment", status: "Pending"  },
  { id: "APP-002", name: "Sarah Williams",  email: "sarah@email.com",   applied: "11 Jun 2024", time: "02:15 PM", price: "$2,450", property: "Downtown Loft",           status: "Approved" },
  { id: "APP-003", name: "David Chen",      email: "david@email.com",   applied: "10 Jun 2024", time: "09:00 AM", price: "$980",   property: "Cozy Family Home",        status: "Pending"  },
  { id: "APP-004", name: "Emma Davis",      email: "emma@email.com",    applied: "09 Jun 2024", time: "04:45 PM", price: "$3,100", property: "Luxury Penthouse Suite",  status: "Rejected" },
  { id: "APP-005", name: "James Wilson",    email: "james@email.com",   applied: "08 Jun 2024", time: "11:00 AM", price: "$1,750", property: "Waterfront Condo",        status: "Approved" },
  { id: "APP-006", name: "Aisha Patel",     email: "aisha@email.com",   applied: "07 Jun 2024", time: "03:30 PM", price: "$2,100", property: "Suburban Villa",          status: "Pending"  },
];

// â”€â”€ Transactions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const transactions = [
  { id: "TXN-9812", date: "14 Jun 2024", type: "Rent Payment",    property: "Modern Studio Apartment", tenant: "Sarah Williams",  amount: "+$2,800", status: "Completed" },
  { id: "TXN-9811", date: "13 Jun 2024", type: "Sale Deposit",    property: "Luxury Penthouse Suite",  tenant: "Marcus Johnson",  amount: "+$62,500",status: "Completed" },
  { id: "TXN-9810", date: "12 Jun 2024", type: "Maintenance Fee", property: "Cozy Family Home",        tenant: "David Chen",      amount: "-$450",   status: "Completed" },
  { id: "TXN-9809", date: "11 Jun 2024", type: "Rent Payment",    property: "Downtown Loft",           tenant: "Emma Davis",      amount: "+$3,500", status: "Completed" },
  { id: "TXN-9808", date: "10 Jun 2024", type: "Refund",          property: "Waterfront Condo",        tenant: "James Wilson",    amount: "-$200",   status: "Refunded"  },
  { id: "TXN-9807", date: "09 Jun 2024", type: "Rent Payment",    property: "Suburban Villa",          tenant: "Aisha Patel",     amount: "+$4,200", status: "Completed" },
  { id: "TXN-9806", date: "08 Jun 2024", type: "Late Fee",        property: "Modern Studio Apartment", tenant: "Sarah Williams",  amount: "+$75",    status: "Completed" },
];

// â”€â”€ Agents â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const agents = [
  { id: 1, name: "Rachel Torres",  role: "Senior Agent",   deals: 48, revenue: "$2.4M", rating: 4.9, avatar: "RT", color: "#003a5d", phone: "+1 (555) 001-2345", email: "rachel@realdash.com"  },
  { id: 2, name: "Kevin Adeyemi",  role: "Property Agent", deals: 35, revenue: "$1.8M", rating: 4.7, avatar: "KA", color: "#6366f1", phone: "+1 (555) 002-3456", email: "kevin@realdash.com"   },
  { id: 3, name: "Nina Bergstrom", role: "Listing Agent",  deals: 29, revenue: "$1.2M", rating: 4.6, avatar: "NB", color: "#22c55e", phone: "+1 (555) 003-4567", email: "nina@realdash.com"    },
  { id: 4, name: "Omar Hassan",    role: "Senior Agent",   deals: 52, revenue: "$3.1M", rating: 5.0, avatar: "OH", color: "#f59e0b", phone: "+1 (555) 004-5678", email: "omar@realdash.com"    },
  { id: 5, name: "Priya Nair",     role: "Junior Agent",   deals: 12, revenue: "$480K", rating: 4.3, avatar: "PN", color: "#ef4444", phone: "+1 (555) 005-6789", email: "priya@realdash.com"   },
  { id: 6, name: "Leo Marchetti",  role: "Property Agent", deals: 40, revenue: "$2.0M", rating: 4.8, avatar: "LM", color: "#0ea5e9", phone: "+1 (555) 006-7890", email: "leo@realdash.com"     },
];

// â”€â”€ Messages â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const messages = [
  { id: 1, from: "Marcus Johnson",  avatar: "MJ", color: "#003a5d", time: "10:30 AM", preview: "Hi, I wanted to follow up on my application for the Modern Studio...", unread: 2  },
  { id: 2, from: "Sarah Williams",  avatar: "SW", color: "#6366f1", time: "Yesterday", preview: "Thank you for approving my application! When can I sign the lease?",   unread: 0  },
  { id: 3, from: "David Chen",      avatar: "DC", color: "#22c55e", time: "Yesterday", preview: "Could you let me know the outcome of my application for the Cozy...",  unread: 1  },
  { id: 4, from: "Emma Davis",      avatar: "ED", color: "#f59e0b", time: "Mon",       preview: "I'm interested in viewing the Luxury Penthouse Suite. Is it still...",  unread: 0  },
  { id: 5, from: "James Wilson",    avatar: "JW", color: "#ef4444", time: "Sun",       preview: "The maintenance request has been submitted. Please review at your...",   unread: 0  },
];

export const messageThread = [
  { id: 1, from: "Marcus Johnson", me: false, text: "Hi, I wanted to follow up on my application for the Modern Studio Apartment.", time: "10:28 AM" },
  { id: 2, from: "Me",             me: true,  text: "Hi Marcus! Your application is currently under review. We'll have an answer for you by tomorrow.",        time: "10:30 AM" },
  { id: 3, from: "Marcus Johnson", me: false, text: "Great, thank you! Is there anything else you need from me?",                                              time: "10:31 AM" },
  { id: 4, from: "Me",             me: true,  text: "We might need a reference from your previous landlord. Can you send that over?",                          time: "10:33 AM" },
  { id: 5, from: "Marcus Johnson", me: false, text: "Sure, I'll send it right away. Thanks for getting back to me so quickly!",                                time: "10:35 AM" },
];

// â”€â”€ History â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const historyItems = [
  { date: "June 2024",  events: [
    { id: "H-001", type: "Sold",     property: "Suburban Villa",          address: "15 Garden Lane, NJ",   price: "$540,000", date: "14 Jun",  icon: "ðŸ¡" },
    { id: "H-002", type: "Rented",   property: "Downtown Loft",           address: "200 Canal St, SoHo",   price: "$3,500/mo",date: "11 Jun",  icon: "ðŸ”‘" },
    { id: "H-003", type: "Listed",   property: "Waterfront Condo",        address: "7 Harbor View, JC",    price: "$4,200/mo",date: "08 Jun",  icon: "ðŸ“‹" },
  ]},
  { date: "May 2024",   events: [
    { id: "H-004", type: "Sold",     property: "Cozy Family Home",        address: "88 Oak Street, Queens",price: "$875,000", date: "28 May",  icon: "ðŸ¡" },
    { id: "H-005", type: "Listed",   property: "Modern Studio Apartment", address: "45 West Ave, Brooklyn",price: "$2,800/mo",date: "15 May",  icon: "ðŸ“‹" },
  ]},
];
export const descartePorMotivo = {
  total: 24,
  items: [
    { motivo: "Quitar a vista",              qty: 12, value: 1431800  },
    { motivo: "Outros",                      qty: 8,  value: 6230632  },
    { motivo: "Vendeu agio",                 qty: 2,  value: 779650   },
    { motivo: "Fazer distrato",              qty: 1,  value: 1        },
    { motivo: "Fechou c/ outro corresp.",    qty: 1,  value: 1        },
  ],
};

export const unidadesFinalizacao = [
  { faixa: "0-10",  value: 0       },
  { faixa: "10-20", value: 2600000 },
  { faixa: "21-30", value: 0       },
  { faixa: "31-60", value: 0       },
  { faixa: "61-90", value: 0       },
  { faixa: "91+",   value: 0       },
];

export const pipeOperacional = [
  { fase: "Novas propostas",      value: 155700000, qty: 54 },
  { fase: "Analise de credito",   value: 9100000,   qty: 14 },
  { fase: "Analise de garantia",  value: 2900000,   qty: 7  },
  { fase: "Montagem de dossie",   value: 0,         qty: 0  },
  { fase: "Analise juridica",     value: 2000000,   qty: 2  },
  { fase: "Emissao de contrato",  value: 500100,    qty: 1  },
  { fase: "Assinatura",           value: 0,         qty: 0  },
  { fase: "Registro",             value: 335300,    qty: 1  },
  { fase: "Liberacao de recurso", value: 2400000,   qty: 6  },
];
