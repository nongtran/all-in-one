export interface InfraShapeDef {
  id: string;
  name: string;
  category: 'client' | 'routing' | 'compute' | 'storage' | 'messaging' | 'security';
  icon: string;
  color: string;
  bgColor: string;
  description: string;
  defaultData: {
    label: string;
    subtext?: string;
    type?: string;
    metrics?: string;
  };
}

export const INFRA_SHAPES: InfraShapeDef[] = [
  {
    id: 'infra-client-browser',
    name: 'Web Browser / Client',
    category: 'client',
    icon: 'Globe',
    color: '#38BDF8',
    bgColor: '#0C4A6E',
    description: 'Web client application or SPA',
    defaultData: { label: 'Web Client', subtext: 'React / Next.js', metrics: 'HTTPS / WSS' },
  },
  {
    id: 'infra-client-mobile',
    name: 'Mobile App',
    category: 'client',
    icon: 'Smartphone',
    color: '#818CF8',
    bgColor: '#312E81',
    description: 'iOS / Android client',
    defaultData: { label: 'Mobile App', subtext: 'React Native / Flutter' },
  },
  {
    id: 'infra-lb',
    name: 'Load Balancer',
    category: 'routing',
    icon: 'Split',
    color: '#34D399',
    bgColor: '#064E3B',
    description: 'Distributes traffic across servers (Round-Robin/LeastConn)',
    defaultData: { label: 'Load Balancer', subtext: 'HAProxy / ALB', metrics: 'SSL Termination' },
  },
  {
    id: 'infra-api-gw',
    name: 'API Gateway',
    category: 'routing',
    icon: 'DoorOpen',
    color: '#F472B6',
    bgColor: '#831843',
    description: 'Auth, rate-limiting, request routing, telemetry',
    defaultData: { label: 'API Gateway', subtext: 'Auth & Rate Limiter', metrics: 'JWT / API Key' },
  },
  {
    id: 'infra-cdn',
    name: 'CDN Edge',
    category: 'routing',
    icon: 'Zap',
    color: '#FBBF24',
    bgColor: '#78350F',
    description: 'Edge caching for static assets & media',
    defaultData: { label: 'CDN Edge', subtext: 'Cloudflare / CloudFront', metrics: 'Cache Hit 98%' },
  },
  {
    id: 'infra-microservice',
    name: 'Microservice',
    category: 'compute',
    icon: 'Cpu',
    color: '#A78BFA',
    bgColor: '#4C1D95',
    description: 'Stateless domain business logic service',
    defaultData: { label: 'Order Service', subtext: 'Node.js / Go / Java', metrics: 'REST / gRPC' },
  },
  {
    id: 'infra-worker',
    name: 'Background Worker',
    category: 'compute',
    icon: 'Cog',
    color: '#FB923C',
    bgColor: '#7C2D12',
    description: 'Async task processing & consumers',
    defaultData: { label: 'Worker Process', subtext: 'Celery / BullMQ', metrics: 'Async Jobs' },
  },
  {
    id: 'infra-cache',
    name: 'In-Memory Cache',
    category: 'storage',
    icon: 'Layers',
    color: '#EF4444',
    bgColor: '#7F1D1D',
    description: 'Low-latency RAM cache (Redis / Memcached)',
    defaultData: { label: 'Redis Cache', subtext: 'Cluster Mode', metrics: '< 2ms latency' },
  },
  {
    id: 'infra-sql',
    name: 'Primary SQL DB',
    category: 'storage',
    icon: 'Database',
    color: '#60A5FA',
    bgColor: '#1E3A8A',
    description: 'Relational ACID master/replica database',
    defaultData: { label: 'PostgreSQL DB', subtext: 'Primary & Read Replicas', metrics: 'ACID / Sharded' },
  },
  {
    id: 'infra-nosql',
    name: 'NoSQL Document Store',
    category: 'storage',
    icon: 'FolderTree',
    color: '#34D399',
    bgColor: '#064E3B',
    description: 'High-throughput document or key-value DB',
    defaultData: { label: 'MongoDB / DynamoDB', subtext: 'Document Collection', metrics: 'Partition Key' },
  },
  {
    id: 'infra-queue',
    name: 'Message Broker / Queue',
    category: 'messaging',
    icon: 'ArrowRightLeft',
    color: '#C084FC',
    bgColor: '#581C87',
    description: 'Decouples async producer and consumer systems',
    defaultData: { label: 'Kafka / RabbitMQ', subtext: 'Event Stream', metrics: 'Pub / Sub' },
  },
  {
    id: 'infra-firewall',
    name: 'WAF / Firewall',
    category: 'security',
    icon: 'Shield',
    color: '#F87171',
    bgColor: '#7F1D1D',
    description: 'DDoS mitigation and application firewall',
    defaultData: { label: 'WAF / Shield', subtext: 'Rate Limits & IP Filter' },
  },
];
