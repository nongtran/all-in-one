import { Node, Edge } from '@xyflow/react';

export interface DiagramTemplate {
  id: string;
  name: string;
  category: 'cloud' | 'system-design' | 'uml' | 'pattern' | 'mindmap';
  description: string;
  nodes: Node[];
  edges: Edge[];
}

export const DIAGRAM_TEMPLATES: DiagramTemplate[] = [
  // ─── 1. AWS HIGH-AVAILABILITY CLOUD ARCHITECTURE ─────────────────
  {
    id: 'tpl-aws-ha',
    name: 'AWS High-Availability Architecture',
    category: 'cloud',
    description: 'Production cloud stack: CloudFront CDN, API Gateway, Lambda / EC2, RDS Multi-AZ & S3 storage',
    nodes: [
      {
        id: 'vpc-group',
        type: 'groupNode',
        position: { x: 300, y: 80 },
        data: { label: 'AWS VPC (Virtual Private Cloud)', color: '#FF9900', strokeStyle: 'dashed' },
        style: { width: 720, height: 440 },
      },
      {
        id: 'node-client',
        type: 'infraNode',
        position: { x: 40, y: 220 },
        data: { label: 'Web / Mobile Clients', subtext: 'Global Users', icon: 'Globe', color: '#38BDF8', bgColor: '#0C4A6E' },
      },
      {
        id: 'node-cf',
        type: 'cloudService',
        position: { x: 330, y: 220 },
        parentId: 'vpc-group',
        data: { name: 'CloudFront CDN', provider: 'aws', badge: 'AWS', color: '#FF9900', bgColor: '#3b2505', subtext: 'Edge Cache' },
      },
      {
        id: 'node-apigw',
        type: 'cloudService',
        position: { x: 490, y: 150 },
        parentId: 'vpc-group',
        data: { name: 'API Gateway', provider: 'aws', badge: 'AWS', color: '#FF9900', bgColor: '#3b2505', subtext: 'REST & Auth' },
      },
      {
        id: 'node-s3',
        type: 'cloudService',
        position: { x: 490, y: 310 },
        parentId: 'vpc-group',
        data: { name: 'Amazon S3', provider: 'aws', badge: 'AWS', color: '#3B48CC', bgColor: '#161c47', subtext: 'Static Assets' },
      },
      {
        id: 'node-lambda',
        type: 'cloudService',
        position: { x: 670, y: 150 },
        parentId: 'vpc-group',
        data: { name: 'AWS Lambda', provider: 'aws', badge: 'AWS', color: '#FF9900', bgColor: '#3b2505', subtext: 'Serverless Functions' },
      },
      {
        id: 'node-rds',
        type: 'cloudService',
        position: { x: 860, y: 150 },
        parentId: 'vpc-group',
        data: { name: 'Amazon RDS', provider: 'aws', badge: 'AWS', color: '#3B48CC', bgColor: '#161c47', subtext: 'PostgreSQL Multi-AZ' },
      },
      {
        id: 'node-redis',
        type: 'cloudService',
        position: { x: 860, y: 290 },
        parentId: 'vpc-group',
        data: { name: 'ElastiCache (Redis)', provider: 'devops', badge: 'Redis', color: '#DC382D', bgColor: '#3d0a06', subtext: 'Session & Cache' },
      },
    ],
    edges: [
      { id: 'e1', source: 'node-client', target: 'node-cf', label: 'HTTPS', animated: true },
      { id: 'e2', source: 'node-cf', target: 'node-apigw', label: '/api/*' },
      { id: 'e3', source: 'node-cf', target: 'node-s3', label: '/static/*' },
      { id: 'e4', source: 'node-apigw', target: 'node-lambda', label: 'Trigger', animated: true },
      { id: 'e5', source: 'node-lambda', target: 'node-rds', label: 'Read/Write' },
      { id: 'e6', source: 'node-lambda', target: 'node-redis', label: 'Cache Lookup' },
    ],
  },

  // ─── 2. MICROSERVICES & EVENT STREAMING ARCHITECTURE ────────────
  {
    id: 'tpl-microservices',
    name: 'Microservices & Event-Driven Architecture',
    category: 'system-design',
    description: 'Stateless services, API gateway, Kafka event broker, and independent polyglot data stores',
    nodes: [
      {
        id: 'ms-client',
        type: 'infraNode',
        position: { x: 50, y: 200 },
        data: { label: 'Client Apps', subtext: 'Web & Mobile Apps', icon: 'Globe', color: '#38BDF8', bgColor: '#0C4A6E' },
      },
      {
        id: 'ms-gw',
        type: 'infraNode',
        position: { x: 260, y: 200 },
        data: { label: 'API Gateway', subtext: 'Rate Limit & Auth Token', icon: 'DoorOpen', color: '#F472B6', bgColor: '#831843' },
      },
      {
        id: 'ms-order',
        type: 'infraNode',
        position: { x: 500, y: 100 },
        data: { label: 'Order Service', subtext: 'gRPC / Node.js', icon: 'Cpu', color: '#A78BFA', bgColor: '#4C1D95' },
      },
      {
        id: 'ms-user',
        type: 'infraNode',
        position: { x: 500, y: 200 },
        data: { label: 'User Service', subtext: 'REST / Go', icon: 'Cpu', color: '#A78BFA', bgColor: '#4C1D95' },
      },
      {
        id: 'ms-payment',
        type: 'infraNode',
        position: { x: 500, y: 300 },
        data: { label: 'Payment Service', subtext: 'gRPC / Java', icon: 'Cpu', color: '#A78BFA', bgColor: '#4C1D95' },
      },
      {
        id: 'ms-kafka',
        type: 'cloudService',
        position: { x: 740, y: 200 },
        data: { name: 'Apache Kafka', provider: 'devops', badge: 'Kafka', color: '#E01A59', bgColor: '#330413', subtext: 'Event Bus' },
      },
      {
        id: 'ms-worker-notif',
        type: 'infraNode',
        position: { x: 960, y: 120 },
        data: { label: 'Notification Consumer', subtext: 'Email / Push Notification', icon: 'Cog', color: '#FB923C', bgColor: '#7C2D12' },
      },
      {
        id: 'ms-worker-analytics',
        type: 'infraNode',
        position: { x: 960, y: 280 },
        data: { label: 'Analytics Pipeline', subtext: 'ClickHouse / BigQuery', icon: 'Cog', color: '#FB923C', bgColor: '#7C2D12' },
      },
    ],
    edges: [
      { id: 'e1', source: 'ms-client', target: 'ms-gw', label: 'HTTP / GraphQL', animated: true },
      { id: 'e2', source: 'ms-gw', target: 'ms-order', label: 'Routes /orders' },
      { id: 'e3', source: 'ms-gw', target: 'ms-user', label: 'Routes /users' },
      { id: 'e4', source: 'ms-gw', target: 'ms-payment', label: 'Routes /payments' },
      { id: 'e5', source: 'ms-order', target: 'ms-kafka', label: 'Produce OrderCreated', animated: true },
      { id: 'e6', source: 'ms-payment', target: 'ms-kafka', label: 'Produce PaymentSuccess', animated: true },
      { id: 'e7', source: 'ms-kafka', target: 'ms-worker-notif', label: 'Consume Events', animated: true },
      { id: 'e8', source: 'ms-kafka', target: 'ms-worker-analytics', label: 'Stream Analytics', animated: true },
    ],
  },

  // ─── 3. UML CLASS DIAGRAM: ORDER & BILLING SYSTEM ────────────────
  {
    id: 'tpl-uml-order',
    name: 'UML Class Diagram — E-Commerce Domain',
    category: 'uml',
    description: 'Object-oriented domain model with interfaces, inheritance, associations and enumerations',
    nodes: [
      {
        id: 'uml-1',
        type: 'umlClass',
        position: { x: 80, y: 160 },
        data: {
          name: 'Customer',
          type: 'class',
          color: '#8B5CF6',
          bgColor: '#1E1B4B',
          attributes: ['- customerId: UUID', '- email: string', '- shippingAddress: Address'],
          methods: ['+ placeOrder(cart: Cart): Order', '+ getOrderHistory(): Order[]'],
        },
      },
      {
        id: 'uml-2',
        type: 'umlClass',
        position: { x: 420, y: 160 },
        data: {
          name: 'Order',
          type: 'class',
          color: '#8B5CF6',
          bgColor: '#1E1B4B',
          attributes: ['- orderId: UUID', '- date: Date', '- status: OrderStatus', '- total: Decimal'],
          methods: ['+ addItem(item: OrderItem): void', '+ calculateTotal(): Decimal', '+ cancel(): boolean'],
        },
      },
      {
        id: 'uml-3',
        type: 'umlClass',
        position: { x: 740, y: 80 },
        data: {
          name: 'OrderItem',
          type: 'class',
          color: '#8B5CF6',
          bgColor: '#1E1B4B',
          attributes: ['- productId: UUID', '- quantity: int', '- unitPrice: Decimal'],
          methods: ['+ getSubtotal(): Decimal'],
        },
      },
      {
        id: 'uml-4',
        type: 'umlClass',
        position: { x: 740, y: 280 },
        data: {
          name: 'PaymentProcessor',
          stereotype: '«interface»',
          type: 'interface',
          color: '#06B6D4',
          bgColor: '#083344',
          attributes: [],
          methods: ['+ authorize(amount: Decimal): Token', '+ capture(token: Token): Receipt'],
        },
      },
      {
        id: 'uml-5',
        type: 'umlClass',
        position: { x: 420, y: 440 },
        data: {
          name: 'OrderStatus',
          stereotype: '«enumeration»',
          type: 'enum',
          color: '#10B981',
          bgColor: '#064E3B',
          attributes: ['PENDING', 'PROCESSING', 'PAID', 'SHIPPED', 'CANCELLED'],
          methods: [],
        },
      },
    ],
    edges: [
      { id: 'e1', source: 'uml-1', target: 'uml-2', label: '1 .. * places' },
      { id: 'e2', source: 'uml-2', target: 'uml-3', label: '1 .. * contains (composition)' },
      { id: 'e3', source: 'uml-2', target: 'uml-4', label: 'uses processor' },
      { id: 'e4', source: 'uml-2', target: 'uml-5', label: 'has status' },
    ],
  },

  // ─── 4. DESIGN PATTERN: OBSERVER PATTERN ─────────────────────────
  {
    id: 'tpl-pat-observer',
    name: 'Design Pattern — Observer Pattern',
    category: 'pattern',
    description: 'Gang of Four behavioral pattern for event handling and publish/subscribe notification',
    nodes: [
      {
        id: 'p-sub',
        type: 'umlClass',
        position: { x: 80, y: 120 },
        data: {
          name: 'Subject',
          stereotype: '«abstract»',
          type: 'abstract',
          color: '#EC4899',
          bgColor: '#4A044E',
          attributes: ['- observers: List<Observer>'],
          methods: ['+ attach(o: Observer): void', '+ detach(o: Observer): void', '+ notify(): void'],
        },
      },
      {
        id: 'p-obs',
        type: 'umlClass',
        position: { x: 500, y: 120 },
        data: {
          name: 'Observer',
          stereotype: '«interface»',
          type: 'interface',
          color: '#06B6D4',
          bgColor: '#083344',
          attributes: [],
          methods: ['+ update(state: State): void'],
        },
      },
      {
        id: 'p-con-sub',
        type: 'umlClass',
        position: { x: 80, y: 340 },
        data: {
          name: 'ConcreteSubject (EventEmitter)',
          type: 'class',
          color: '#8B5CF6',
          bgColor: '#1E1B4B',
          attributes: ['- state: AppState'],
          methods: ['+ getState(): AppState', '+ setState(s: AppState): void'],
        },
      },
      {
        id: 'p-con-obs1',
        type: 'umlClass',
        position: { x: 420, y: 340 },
        data: {
          name: 'EmailNotificationObserver',
          type: 'class',
          color: '#8B5CF6',
          bgColor: '#1E1B4B',
          attributes: ['- mailClient: MailClient'],
          methods: ['+ update(state: State): void'],
        },
      },
      {
        id: 'p-con-obs2',
        type: 'umlClass',
        position: { x: 740, y: 340 },
        data: {
          name: 'AuditLogObserver',
          type: 'class',
          color: '#8B5CF6',
          bgColor: '#1E1B4B',
          attributes: ['- logFile: string'],
          methods: ['+ update(state: State): void'],
        },
      },
    ],
    edges: [
      { id: 'e1', source: 'p-sub', target: 'p-obs', label: 'notifies 1..*' },
      { id: 'e2', source: 'p-con-sub', target: 'p-sub', label: 'extends (inheritance)' },
      { id: 'e3', source: 'p-con-obs1', target: 'p-obs', label: 'implements' },
      { id: 'e4', source: 'p-con-obs2', target: 'p-obs', label: 'implements' },
    ],
  },

  // ─── 5. MINDMAP: SYSTEM DESIGN FOUNDATIONS ───────────────────────
  {
    id: 'tpl-mindmap-sysdesign',
    name: 'Mindmap — System Design Interview Topics',
    category: 'mindmap',
    description: 'Comprehensive software engineering mindmap covering scalability, storage, caching & resilience',
    nodes: [
      {
        id: 'mm-center',
        type: 'mindmapNode',
        position: { x: 500, y: 260 },
        data: { label: 'System Design Mastery', color: '#7C3AED', isRoot: true },
      },
      {
        id: 'mm-scale',
        type: 'mindmapNode',
        position: { x: 200, y: 100 },
        data: { label: 'Scalability', color: '#38BDF8', subtext: 'Vertical vs Horizontal, Stateless, Auto-scaling' },
      },
      {
        id: 'mm-db',
        type: 'mindmapNode',
        position: { x: 800, y: 100 },
        data: { label: 'Data Storage', color: '#34D399', subtext: 'SQL vs NoSQL, Sharding, Read Replicas' },
      },
      {
        id: 'mm-cache',
        type: 'mindmapNode',
        position: { x: 200, y: 420 },
        data: { label: 'Caching Strategies', color: '#F59E0B', subtext: 'Cache-Aside, Write-Through, Redis, CDN' },
      },
      {
        id: 'mm-msg',
        type: 'mindmapNode',
        position: { x: 800, y: 420 },
        data: { label: 'Messaging & Async', color: '#EC4899', subtext: 'Message Queues, Pub/Sub, Kafka, SQS' },
      },
      {
        id: 'mm-scale-sub1',
        type: 'mindmapNode',
        position: { x: 20, y: 40 },
        data: { label: 'Load Balancing (L4/L7)', color: '#38BDF8' },
      },
      {
        id: 'mm-scale-sub2',
        type: 'mindmapNode',
        position: { x: 20, y: 140 },
        data: { label: 'Consistent Hashing', color: '#38BDF8' },
      },
      {
        id: 'mm-db-sub1',
        type: 'mindmapNode',
        position: { x: 1060, y: 60 },
        data: { label: 'CAP Theorem & PACELC', color: '#34D399' },
      },
      {
        id: 'mm-db-sub2',
        type: 'mindmapNode',
        position: { x: 1060, y: 160 },
        data: { label: 'Replication & Master-Slave', color: '#34D399' },
      },
    ],
    edges: [
      { id: 'e1', source: 'mm-center', target: 'mm-scale', animated: true },
      { id: 'e2', source: 'mm-center', target: 'mm-db', animated: true },
      { id: 'e3', source: 'mm-center', target: 'mm-cache', animated: true },
      { id: 'e4', source: 'mm-center', target: 'mm-msg', animated: true },
      { id: 'e5', source: 'mm-scale', target: 'mm-scale-sub1' },
      { id: 'e6', source: 'mm-scale', target: 'mm-scale-sub2' },
      { id: 'e7', source: 'mm-db', target: 'mm-db-sub1' },
      { id: 'e8', source: 'mm-db', target: 'mm-db-sub2' },
    ],
  },
];
