export interface UmlClassDef {
  id: string;
  name: string;
  stereotype?: string;
  type: 'class' | 'interface' | 'abstract' | 'enum' | 'package' | 'actor' | 'usecase';
  attributes: string[];
  methods: string[];
  color: string;
  bgColor: string;
  description: string;
}

export const UML_SHAPES: UmlClassDef[] = [
  {
    id: 'uml-class',
    name: 'OrderService',
    stereotype: '',
    type: 'class',
    attributes: [
      '- orderId: UUID',
      '- customerId: string',
      '- status: OrderStatus',
      '- totalAmount: Decimal',
    ],
    methods: [
      '+ createOrder(items: Item[]): Order',
      '+ cancelOrder(id: UUID): boolean',
      '+ getStatus(): OrderStatus',
    ],
    color: '#8B5CF6',
    bgColor: '#1E1B4B',
    description: 'Standard UML Class with attributes and methods',
  },
  {
    id: 'uml-interface',
    name: 'PaymentProcessor',
    stereotype: '«interface»',
    type: 'interface',
    attributes: [],
    methods: [
      '+ processPayment(amount: Decimal): Result',
      '+ refund(txId: string): boolean',
    ],
    color: '#06B6D4',
    bgColor: '#083344',
    description: 'UML Interface definition',
  },
  {
    id: 'uml-abstract',
    name: 'BaseEntity',
    stereotype: '«abstract»',
    type: 'abstract',
    attributes: [
      '# id: string',
      '# createdAt: Date',
      '# updatedAt: Date',
    ],
    methods: [
      '+ getId(): string',
      '# validate(): void',
    ],
    color: '#EC4899',
    bgColor: '#4A044E',
    description: 'Abstract class with protected fields',
  },
  {
    id: 'uml-enum',
    name: 'OrderStatus',
    stereotype: '«enumeration»',
    type: 'enum',
    attributes: ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'CANCELLED'],
    methods: [],
    color: '#10B981',
    bgColor: '#064E3B',
    description: 'Enumeration with fixed values',
  },
  {
    id: 'uml-actor',
    name: 'Customer / User',
    type: 'actor',
    attributes: [],
    methods: [],
    color: '#F59E0B',
    bgColor: '#451A03',
    description: 'Actor in Use Case or Sequence diagrams',
  },
  {
    id: 'uml-usecase',
    name: 'Checkout Order',
    type: 'usecase',
    attributes: [],
    methods: [],
    color: '#3B82F6',
    bgColor: '#172554',
    description: 'Use Case oval for requirements modeling',
  },
  {
    id: 'uml-package',
    name: 'billing_domain',
    type: 'package',
    attributes: ['Contains payment, invoice, and subscription models'],
    methods: [],
    color: '#A855F7',
    bgColor: '#3B0764',
    description: 'Package namespace boundary',
  },
];
