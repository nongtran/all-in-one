import React from 'react';

export interface CloudServiceDef {
  id: string;
  name: string;
  provider: 'aws' | 'gcp' | 'azure' | 'devops';
  category: 'compute' | 'storage' | 'database' | 'network' | 'messaging' | 'security' | 'analytics';
  color: string;
  bgColor: string;
  badge: string;
  iconSvg: React.ReactNode;
  description: string;
}

export const CLOUD_SERVICES: CloudServiceDef[] = [
  // ─── AWS ────────────────────────────────────────────────────────
  {
    id: 'aws-ec2',
    name: 'Amazon EC2',
    provider: 'aws',
    category: 'compute',
    color: '#FF9900',
    bgColor: '#3b2505',
    badge: 'AWS',
    description: 'Virtual cloud servers',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="8" rx="2" />
        <rect x="2" y="14" width="20" height="8" rx="2" />
        <line x1="6" y1="6" x2="6.01" y2="6" />
        <line x1="6" y1="18" x2="6.01" y2="18" />
      </svg>
    ),
  },
  {
    id: 'aws-lambda',
    name: 'AWS Lambda',
    provider: 'aws',
    category: 'compute',
    color: '#FF9900',
    bgColor: '#3b2505',
    badge: 'AWS',
    description: 'Serverless compute engine',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4h4l6 14h6" />
        <path d="M12 4l-4 8" />
      </svg>
    ),
  },
  {
    id: 'aws-s3',
    name: 'Amazon S3',
    provider: 'aws',
    category: 'storage',
    color: '#3B48CC',
    bgColor: '#161c47',
    badge: 'AWS',
    description: 'Scalable object storage',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#5668F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    ),
  },
  {
    id: 'aws-rds',
    name: 'Amazon RDS',
    provider: 'aws',
    category: 'database',
    color: '#3B48CC',
    bgColor: '#161c47',
    badge: 'AWS',
    description: 'Managed relational database',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#5668F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v6c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        <path d="M3 11v6c0 1.66 4 3 9 3s9-1.34 9-3v-6" />
      </svg>
    ),
  },
  {
    id: 'aws-dynamodb',
    name: 'Amazon DynamoDB',
    provider: 'aws',
    category: 'database',
    color: '#3B48CC',
    bgColor: '#161c47',
    badge: 'AWS',
    description: 'Key-value & document NoSQL DB',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#5668F5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </svg>
    ),
  },
  {
    id: 'aws-cloudfront',
    name: 'CloudFront CDN',
    provider: 'aws',
    category: 'network',
    color: '#FF9900',
    bgColor: '#3b2505',
    badge: 'AWS',
    description: 'Global content delivery network',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  {
    id: 'aws-apigateway',
    name: 'API Gateway',
    provider: 'aws',
    category: 'network',
    color: '#FF9900',
    bgColor: '#3b2505',
    badge: 'AWS',
    description: 'API endpoint & routing manager',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#FF9900" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M7 12h10" />
        <path d="M13 8l4 4-4 4" />
      </svg>
    ),
  },
  {
    id: 'aws-sqs',
    name: 'Amazon SQS',
    provider: 'aws',
    category: 'messaging',
    color: '#FF4F8B',
    bgColor: '#38121f',
    badge: 'AWS',
    description: 'Message queuing service',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#FF4F8B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="4" y1="6" x2="20" y2="6" />
        <line x1="4" y1="12" x2="20" y2="12" />
        <line x1="4" y1="18" x2="20" y2="18" />
        <circle cx="8" cy="6" r="2" fill="#FF4F8B" />
        <circle cx="14" cy="12" r="2" fill="#FF4F8B" />
        <circle cx="10" cy="18" r="2" fill="#FF4F8B" />
      </svg>
    ),
  },

  // ─── GCP (Google Cloud) ─────────────────────────────────────────
  {
    id: 'gcp-compute',
    name: 'Compute Engine',
    provider: 'gcp',
    category: 'compute',
    color: '#4285F4',
    bgColor: '#102242',
    badge: 'GCP',
    description: 'Scalable VMs on Google Cloud',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4285F4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <line x1="9" y1="1" x2="9" y2="4" />
        <line x1="15" y1="1" x2="15" y2="4" />
        <line x1="9" y1="20" x2="9" y2="23" />
        <line x1="15" y1="20" x2="15" y2="23" />
      </svg>
    ),
  },
  {
    id: 'gcp-cloudrun',
    name: 'Cloud Run',
    provider: 'gcp',
    category: 'compute',
    color: '#4285F4',
    bgColor: '#102242',
    badge: 'GCP',
    description: 'Serverless containers',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4285F4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="5 3 19 12 5 21 5 3" />
      </svg>
    ),
  },
  {
    id: 'gcp-gcs',
    name: 'Cloud Storage',
    provider: 'gcp',
    category: 'storage',
    color: '#4285F4',
    bgColor: '#102242',
    badge: 'GCP',
    description: 'Object storage & buckets',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4285F4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      </svg>
    ),
  },
  {
    id: 'gcp-cloudsql',
    name: 'Cloud SQL',
    provider: 'gcp',
    category: 'database',
    color: '#4285F4',
    bgColor: '#102242',
    badge: 'GCP',
    description: 'Managed PostgreSQL & MySQL',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#4285F4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      </svg>
    ),
  },
  {
    id: 'gcp-pubsub',
    name: 'Cloud Pub/Sub',
    provider: 'gcp',
    category: 'messaging',
    color: '#34A853',
    bgColor: '#0f3317',
    badge: 'GCP',
    description: 'Global asynchronous messaging',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#34A853" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
      </svg>
    ),
  },

  // ─── Azure (Microsoft) ──────────────────────────────────────────
  {
    id: 'azure-vm',
    name: 'Virtual Machines',
    provider: 'azure',
    category: 'compute',
    color: '#0089D6',
    bgColor: '#042236',
    badge: 'Azure',
    description: 'Linux & Windows virtual machines',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#0089D6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
  },
  {
    id: 'azure-functions',
    name: 'Azure Functions',
    provider: 'azure',
    category: 'compute',
    color: '#0089D6',
    bgColor: '#042236',
    badge: 'Azure',
    description: 'Event-driven serverless code',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#0089D6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    id: 'azure-blob',
    name: 'Blob Storage',
    provider: 'azure',
    category: 'storage',
    color: '#0089D6',
    bgColor: '#042236',
    badge: 'Azure',
    description: 'Unstructured object data store',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#0089D6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
        <path d="M12 12v9" />
        <path d="m8 17 4 4 4-4" />
      </svg>
    ),
  },
  {
    id: 'azure-cosmosdb',
    name: 'Cosmos DB',
    provider: 'azure',
    category: 'database',
    color: '#0089D6',
    bgColor: '#042236',
    badge: 'Azure',
    description: 'Globally distributed multi-model DB',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#0089D6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
    ),
  },

  // ─── DevOps & Modern Infrastructure ─────────────────────────────
  {
    id: 'k8s-cluster',
    name: 'Kubernetes Cluster',
    provider: 'devops',
    category: 'compute',
    color: '#326CE5',
    bgColor: '#091c47',
    badge: 'K8s',
    description: 'Container orchestration cluster',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#326CE5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="3" />
        <line x1="12" y1="3" x2="12" y2="9" />
        <line x1="12" y1="15" x2="12" y2="21" />
        <line x1="4.2" y1="7.5" x2="9.4" y2="10.5" />
        <line x1="14.6" y1="13.5" x2="19.8" y2="16.5" />
        <line x1="4.2" y1="16.5" x2="9.4" y2="13.5" />
        <line x1="14.6" y1="10.5" x2="19.8" y2="7.5" />
      </svg>
    ),
  },
  {
    id: 'docker-container',
    name: 'Docker Container',
    provider: 'devops',
    category: 'compute',
    color: '#2496ED',
    bgColor: '#05223b',
    badge: 'Docker',
    description: 'Isolated application container',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#2496ED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 11h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8z" />
        <rect x="7" y="6" width="3" height="3" />
        <rect x="11" y="6" width="3" height="3" />
        <rect x="15" y="6" width="3" height="3" />
        <rect x="11" y="2" width="3" height="3" />
      </svg>
    ),
  },
  {
    id: 'kafka-cluster',
    name: 'Apache Kafka',
    provider: 'devops',
    category: 'messaging',
    color: '#E01A59',
    bgColor: '#330413',
    badge: 'Kafka',
    description: 'Distributed event streaming log',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#E01A59" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="6" r="3" />
        <circle cx="18" cy="18" r="3" />
        <line x1="8.7" y1="10.7" x2="15.3" y2="7.3" />
        <line x1="8.7" y1="13.3" x2="15.3" y2="16.7" />
      </svg>
    ),
  },
  {
    id: 'redis-cache',
    name: 'Redis Cache',
    provider: 'devops',
    category: 'database',
    color: '#DC382D',
    bgColor: '#3d0a06',
    badge: 'Redis',
    description: 'In-memory data store & cache',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#DC382D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 8.5 12 15 22 8.5 12 2" />
        <polyline points="2 15.5 12 22 22 15.5" />
      </svg>
    ),
  },
  {
    id: 'postgres-db',
    name: 'PostgreSQL',
    provider: 'devops',
    category: 'database',
    color: '#336791',
    bgColor: '#0c1a26',
    badge: 'SQL',
    description: 'Relational ACID SQL database',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#336791" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
      </svg>
    ),
  },
  {
    id: 'nginx-lb',
    name: 'NGINX / Reverse Proxy',
    provider: 'devops',
    category: 'network',
    color: '#009639',
    bgColor: '#02240e',
    badge: 'Nginx',
    description: 'High-performance load balancer',
    iconSvg: (
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#009639" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
        <polyline points="7 14 12 9 17 14" />
      </svg>
    ),
  },
];
