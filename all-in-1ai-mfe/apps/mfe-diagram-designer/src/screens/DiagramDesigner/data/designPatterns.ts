export interface PatternDef {
  id: string;
  name: string;
  category: 'behavioral' | 'creational' | 'structural' | 'architecture';
  description: string;
  participants: string[];
}

export const DESIGN_PATTERNS: PatternDef[] = [
  {
    id: 'pat-observer',
    name: 'Observer Pattern',
    category: 'behavioral',
    description: 'Defines a one-to-many dependency between objects so that when one changes state, all dependents are notified automatically.',
    participants: ['Subject (Observable)', 'Observer Interface', 'Concrete Observer A', 'Concrete Observer B'],
  },
  {
    id: 'pat-factory',
    name: 'Factory Method',
    category: 'creational',
    description: 'Provides an interface for creating objects in a superclass, allowing subclasses to alter the type of objects that will be created.',
    participants: ['Creator', 'Concrete Creator', 'Product Interface', 'Concrete Product'],
  },
  {
    id: 'pat-singleton',
    name: 'Singleton Pattern',
    category: 'creational',
    description: 'Ensures that a class has only one instance, while providing a global access point to this instance.',
    participants: ['Singleton (private constructor, static getInstance())'],
  },
  {
    id: 'pat-strategy',
    name: 'Strategy Pattern',
    category: 'behavioral',
    description: 'Defines a family of algorithms, encapsulates each one, and makes them interchangeable at runtime.',
    participants: ['Context', 'Strategy Interface', 'Concrete Strategy A', 'Concrete Strategy B'],
  },
  {
    id: 'pat-mvc',
    name: 'Model-View-Controller (MVC)',
    category: 'architecture',
    description: 'Separates internal representations of information from the ways information is presented to and accepted from the user.',
    participants: ['Model (Data & Business Logic)', 'View (User Interface)', 'Controller (Request Handler)'],
  },
  {
    id: 'pat-cqrs',
    name: 'CQRS & Event Sourcing',
    category: 'architecture',
    description: 'Separates read and update operations for a data store. Updates append to an event store; reads query materialized views.',
    participants: ['Command API', 'Event Store', 'Event Handler', 'Query API', 'Read DB View'],
  },
];
