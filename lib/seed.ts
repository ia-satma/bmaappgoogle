/// <reference types="node" />
import 'dotenv/config'; // Load environment variables
import { db } from './db';
import { usersTable, attendeesTable, sessionsTable, speakersTable, sponsorsTable, ticketOptionsTable, hotelsTable, attendeeFavoriteSessionsTable } from './schema';
import { GITHUB_DATA_PATHS, EXTERNAL_TICKET_PURCHASE_URL_BASE } from '@/constants';
import { Attendee, Session, Speaker, Sponsor, TicketOption, User, TicketType, Hotel } from '@/types';
import bcrypt from 'bcryptjs';
import { inArray } from 'drizzle-orm';

// Mock data to use if GitHub fetch fails
const MOCK_USERS: User[] = [
  // Passwords are 'admin', 'attendee'
  { id: 'user-admin-1', email: 'admin@example.com', passwordHash: '$2a$10$w4rB.J1A9w5fG.Yq8fV6.e2N0y2N6o1.b.L7c0Z0Z0Z', role: 'admin', createdAt: new Date(), updatedAt: new Date() },
  { id: 'user-attendee-1', email: 'attendee@example.com', passwordHash: '$2a$10$w4rB.J1A9w5fG.Yq8fV6.e2N0y2N6o1.b.L7c0Z0Z0Z', role: 'attendee', attendeeId: 'attendee-full-1', createdAt: new Date(), updatedAt: new Date() },
  { id: 'user-attendee-2', email: 'academic@example.com', passwordHash: '$2a$10$w4rB.J1A9w5fG.Yq8fV6.e2N0y2N6o1.b.L7c0Z0Z0Z', role: 'attendee', attendeeId: 'attendee-academic-2', createdAt: new Date(), updatedAt: new Date() },
  { id: 'user-attendee-3', email: 'social@example.com', passwordHash: '$2a$10$w4rB.J1A9w5fG.Yq8fV6.e2N0y2N6o1.b.L7c0Z0Z0Z', role: 'attendee', attendeeId: 'attendee-social-3', createdAt: new Date(), updatedAt: new Date() },
  { id: 'user-attendee-4', email: 'javier.ruiz@example.com', passwordHash: '$2a$10$w4rB.J1A9w5fG.Yq8fV6.e2N0y2N6o1.b.L7c0Z0Z0Z', role: 'attendee', attendeeId: 'attendee-full-4', createdAt: new Date(), updatedAt: new Date() },
  { id: 'user-attendee-5', email: 'laura.fernandez@example.com', passwordHash: '$2a$10$w4rB.J1A9w5fG.Yq8fV6.e2N0y2N6o1.b.L7c0Z0Z0Z', role: 'attendee', attendeeId: 'attendee-academic-5', createdAt: new Date(), updatedAt: new Date() },
].map(user => ({ ...user, passwordHash: bcrypt.hashSync('attendee', 10) })); // Hash mock passwords

const MOCK_ATTENDEES: Attendee[] = [
  { id: 'attendee-full-1', userId: 'user-attendee-1', name: 'Ana María García', email: 'attendee@example.com', ticketType: TicketType.FULL, isCheckedIn: false, qrCodeData: 'attendee-full-1', createdAt: new Date(), updatedAt: new Date() },
  { id: 'attendee-academic-2', userId: 'user-attendee-2', name: 'Carlos David López', email: 'academic@example.com', ticketType: TicketType.ACADEMIC, isCheckedIn: false, qrCodeData: 'attendee-academic-2', createdAt: new Date(), updatedAt: new Date() },
  { id: 'attendee-social-3', userId: 'user-attendee-3', name: 'Sofía Isabel Martínez', email: 'social@example.com', ticketType: TicketType.SOCIAL, isCheckedIn: true, qrCodeData: 'attendee-social-3', createdAt: new Date(), updatedAt: new Date() },
  { id: 'attendee-full-4', userId: 'user-attendee-4', name: 'Javier Andrés Ruiz', email: 'javier.ruiz@example.com', ticketType: TicketType.FULL, isCheckedIn: false, qrCodeData: 'attendee-full-4', createdAt: new Date(), updatedAt: new Date() },
  { id: 'attendee-academic-5', userId: 'user-attendee-5', name: 'Laura Valentina Fernández', email: 'laura.fernandez@example.com', ticketType: TicketType.ACADEMIC, isCheckedIn: false, qrCodeData: 'attendee-academic-5', createdAt: new Date(), updatedAt: new Date() },
];

const MOCK_SPEAKERS: Speaker[] = [
  { id: 'speaker-elena-soto', name: 'Dra. Elena Soto', title: 'Catedrática de Derecho Digital', bio: 'Experta en IA aplicada a la jurisprudencia penal y ciberseguridad. Autora de "Algoritmos y Justicia".', photoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/speakers/elena-soto.jpg', socialLinks: { linkedin: 'https://linkedin.com/in/elenasoto', website: 'https://elenasoto.com' }, createdAt: new Date(), updatedAt: new Date() },
  { id: 'speaker-ricardo-gomez', name: 'Lic. Ricardo Gómez', title: 'Consultor Líder de Ciberseguridad Legal', bio: 'Con más de 15 años de experiencia en protección de datos, compliance digital y litigios tecnológicos.', photoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/speakers/ricardo-gomez.jpg', socialLinks: { twitter: 'https://twitter.com/ricardogomezlegal', linkedin: 'https://linkedin.com/in/ricardogomez' }, createdAt: new Date(), updatedAt: new Date() },
  { id: 'speaker-javier-cortes', name: 'Mtro. Javier Cortés', title: 'Especialista en Ética de la IA', bio: 'Investigador en la intersección de la ética, la tecnología y el impacto social del derecho.', photoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/speakers/javier-cortes.jpg', socialLinks: { website: 'https://eticai.org' }, createdAt: new Date(), updatedAt: new Date() },
  { id: 'speaker-ana-perez', name: 'Mtra. Ana Pérez', title: 'Experta en Derecho Corporativo y Fintech', bio: 'Asesora legal de startups en el ecosistema Fintech y BlockChain, con foco en regulación y fusiones.', photoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/speakers/ana-perez.jpg', socialLinks: { linkedin: 'https://linkedin.com/in/anaperez' }, createdAt: new Date(), updatedAt: new Date() },
  { id: 'speaker-luis-mendoza', name: 'Dr. Luis Mendoza', title: 'Juez Federal Especializado en Delitos Cibernéticos', bio: 'Larga trayectoria en la judicatura, pionero en la aplicación de la ley en el entorno digital.', photoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/speakers/luis-mendoza.jpg', socialLinks: { website: 'https://pjef.gob.mx' }, createdAt: new Date(), updatedAt: new Date() },
  { id: 'speaker-bma-presidente', name: 'Presidente BMA', title: 'Presidente Barra Mexicana de Abogados', bio: 'Líder visionario de la comunidad legal mexicana y anfitrión del congreso.', photoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/speakers/bma-presidente.jpg', createdAt: new Date(), updatedAt: new Date() },
  { id: 'speaker-comite', name: 'Comité Organizador', title: 'Miembros del Comité', bio: 'Equipo dedicado a la planificación y ejecución impecable del congreso.', photoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/speakers/comite.jpg', createdAt: new Date(), updatedAt: new Date() },
  { id: 'speaker-direccion', name: 'Dirección del Evento', title: 'Equipo de Dirección', bio: 'Responsables de la logística general y la experiencia integral de los asistentes.', photoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/speakers/direccion.jpg', createdAt: new Date(), updatedAt: new Date() },
];

const MOCK_SPONSORS: Sponsor[] = [
  { id: 'sponsor-gold-lexcorp', name: 'LexCorp Global', level: 'Gold', logoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/sponsors/lexcorp.png', website: 'https://lexcorp.com', createdAt: new Date(), updatedAt: new Date() },
  { id: 'sponsor-gold-bufete-legal', name: 'Bufete Legal G&A', level: 'Gold', logoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/sponsors/bufete-legal-ga.png', website: 'https://bufetegya.com', createdAt: new Date(), updatedAt: new Date() },
  { id: 'sponsor-silver-future-tech', name: 'Future Legal Tech', level: 'Silver', logoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/sponsors/future-legal-tech.png', website: 'https://futurelegaltech.com', createdAt: new Date(), updatedAt: new Date() },
  { id: 'sponsor-silver-asesoria-juridica', name: 'Asesoría Jurídica Digital', level: 'Silver', logoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/sponsors/asesoria-juridica-digital.png', website: 'https://ajd.mx', createdAt: new Date(), updatedAt: new Date() },
  { id: 'sponsor-bronze-innovalegal', name: 'InnovaLegal Consultores', level: 'Bronze', logoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/sponsors/innovalegal.png', website: 'https://innovalegal.com', createdAt: new Date(), updatedAt: new Date() },
  { id: 'sponsor-media-revista', name: 'Revista Abogacía Hoy', level: 'Media', logoUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/sponsors/revista-abogacia-hoy.png', website: 'https://abogaciahoy.com', createdAt: new Date(), updatedAt: new Date() },
];

const MOCK_SESSIONS: Session[] = [
  // Día 1: Sábado, 26 de octubre de 2024
  { id: 'session-d1-1', title: 'Acreditaciones y Bienvenida', description: 'Registro de asistentes y café de bienvenida para el inicio del congreso.', type: 'SOCIAL', speakerId: 'speaker-comite', time: '08:00 - 09:00', date: '2024-10-26', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d1-2', title: 'Discurso Inaugural: El Futuro Legal', description: 'Visión y perspectivas sobre la evolución de la profesión jurídica por el Presidente de BMA.', type: 'KEYNOTE', speakerId: 'speaker-bma-presidente', time: '09:00 - 10:00', date: '2024-10-26', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d1-3', title: 'Panel: IA y la Transformación del Derecho Penal', description: 'Expertos debaten cómo la IA redefine la investigación y litigación penal.', type: 'ACADEMIC', speakerId: 'speaker-elena-soto', time: '10:30 - 11:30', date: '2024-10-26', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d1-4', title: 'Ciberseguridad y Responsabilidad Legal', description: 'Desafíos legales en la protección de datos y prevención de ciberataques para despachos.', type: 'ACADEMIC', speakerId: 'speaker-ricardo-gomez', time: '11:45 - 12:45', date: '2024-10-26', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d1-5', title: 'Almuerzo de Confraternidad', description: 'Oportunidad para networking y compartir experiencias entre colegas.', type: 'SOCIAL', speakerId: 'speaker-comite', time: '13:00 - 14:30', date: '2024-10-26', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d1-6', title: 'Taller: Herramientas de IA para la Práctica Jurídica', description: 'Sesión práctica sobre cómo integrar herramientas de IA en el día a día del abogado.', type: 'ACADEMIC', speakerId: 'speaker-javier-cortes', time: '15:00 - 16:30', date: '2024-10-26', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d1-7', title: 'Coctel de Bienvenida con Patrocinadores', description: 'Evento social para interactuar con los patrocinadores y colegas.', type: 'SOCIAL', speakerId: 'speaker-direccion', time: '19:00 - 21:00', date: '2024-10-26', createdAt: new Date(), updatedAt: new Date() },

  // Día 2: Domingo, 27 de octubre de 2024
  { id: 'session-d2-1', title: 'Derecho Corporativo en la Era Digital', description: 'Tendencias y retos para las empresas en el entorno legal digital.', type: 'ACADEMIC', speakerId: 'speaker-ana-perez', time: '09:00 - 10:00', date: '2024-10-27', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d2-2', title: 'Masterclass: Litigación Estratégica en Ciberdelitos', description: 'Análisis de casos prácticos y técnicas avanzadas en la defensa contra ciberdelitos.', type: 'ACADEMIC', speakerId: 'speaker-luis-mendoza', time: '10:15 - 11:45', date: '2024-10-27', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d2-3', title: 'Coffee Break y Exposición Comercial', description: 'Espacio para visitar los stands de los patrocinadores y tomar un café.', type: 'SOCIAL', speakerId: 'speaker-comite', time: '11:45 - 12:15', date: '2024-10-27', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d2-4', title: 'Mesa Redonda: Ética y Responsabilidad en el Desarrollo de IA', description: 'Debate multidisciplinario sobre los límites éticos en la creación y uso de IA en el ámbito legal.', type: 'ACADEMIC', speakerId: 'speaker-javier-cortes', time: '12:30 - 13:30', date: '2024-10-27', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d2-5', title: 'Comida de Negocios', description: 'Almuerzo formal para networking y discusión de oportunidades profesionales.', type: 'SOCIAL', speakerId: 'speaker-direccion', time: '13:45 - 15:15', date: '2024-10-27', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d2-6', title: 'Conferencia Magistral: El Papel de la Blockchain en la Contratación', description: 'Exploración de contratos inteligentes y el futuro de las transacciones legales.', type: 'ACADEMIC', speakerId: 'speaker-ana-perez', time: '15:30 - 16:30', date: '2024-10-27', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d2-7', title: 'Cena de Gala y Premiación', description: 'Noche de reconocimiento a la trayectoria y logros de destacados profesionales del derecho. Requiere vestimenta formal.', type: 'SOCIAL', speakerId: 'speaker-direccion', time: '20:00 - 23:00', date: '2024-10-27', createdAt: new Date(), updatedAt: new Date() },

  // Día 3: Lunes, 28 de octubre de 2024
  { id: 'session-d3-1', title: 'Desayuno de Clausura', description: 'Última oportunidad para networking antes de las sesiones finales.', type: 'SOCIAL', speakerId: 'speaker-comite', time: '08:00 - 09:00', date: '2024-10-28', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d3-2', title: 'Taller Avanzado: Protección de Datos y GDPR Local', description: 'Profundización en las regulaciones de protección de datos y su aplicación local.', type: 'ACADEMIC', speakerId: 'speaker-ricardo-gomez', time: '09:00 - 10:30', date: '2024-10-28', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d3-3', title: 'Conferencia: Desafíos Legales de la Realidad Virtual y Aumentada', description: 'Un vistazo a los nuevos marcos legales necesarios para tecnologías inmersivas.', type: 'ACADEMIC', speakerId: 'speaker-elena-soto', time: '10:45 - 11:45', date: '2024-10-28', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d3-4', title: 'Sesión de Preguntas y Respuestas con Ponentes', description: 'Panel abierto para resolver dudas y generar un debate interactivo.', type: 'ACADEMIC', speakerId: 'speaker-comite', time: '12:00 - 13:00', date: '2024-10-28', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d3-5', title: 'Clausura Oficial del Congreso', description: 'Discurso de cierre y agradecimientos por la Dirección del Evento.', type: 'KEYNOTE', speakerId: 'speaker-direccion', time: '13:15 - 14:00', date: '2024-10-28', createdAt: new Date(), updatedAt: new Date() },
  { id: 'session-d3-6', title: 'Descarga de Constancias y Despedida', description: 'Instrucciones para la descarga de constancias de asistencia.', type: 'SOCIAL', speakerId: 'speaker-comite', time: '14:00 - 15:00', date: '2024-10-28', createdAt: new Date(), updatedAt: new Date() },
];

const MOCK_TICKET_OPTIONS: TicketOption[] = [
  {
    id: TicketType.FULL,
    name: 'Pase Completo Premium',
    description: 'Acceso a todas las charlas, talleres, eventos sociales, y material exclusivo del congreso. Incluye comidas y coffee breaks.',
    externalLink: `${EXTERNAL_TICKET_PURCHASE_URL_BASE}-full`,
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: TicketType.ACADEMIC,
    name: 'Pase Académico Plus',
    description: 'Acceso a todas las charlas y conferencias académicas de los 3 días. Ideal para profesionales y estudiantes.',
    externalLink: `${EXTERNAL_TICKET_PURCHASE_URL_BASE}-academic`,
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: TicketType.SOCIAL,
    name: 'Pase Experiencia Social',
    description: 'Acceso exclusivo a eventos de networking, cenas y actividades recreativas. No incluye charlas académicas.',
    externalLink: `${EXTERNAL_TICKET_PURCHASE_URL_BASE}-social`,
    createdAt: new Date(), updatedAt: new Date(),
  },
];

const MOCK_HOTELS: Hotel[] = [
  {
    id: 'hotel-gran-reforma',
    name: 'Hotel Gran Reforma',
    address: 'Av. Paseo de la Reforma 123, Cuauhtémoc, CDMX',
    description: 'Lujoso hotel a pocos pasos del centro de convenciones, ideal para delegados. Cuenta con todas las comodidades de negocios y ocio.',
    imageUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/hotels/hotel-gran-reforma.jpg',
    website: 'https://granreforma.com',
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'hotel-business-suites',
    name: 'Business Suites Ejecutivo',
    address: 'Calle Amberes 45, Juárez, CDMX',
    description: 'Opciones de suites cómodas con cocineta, perfectas para estancias más largas. Ubicación céntrica y servicios ejecutivos.',
    imageUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/hotels/hotel-business-suites.jpg',
    website: 'https://businesssuites.com',
    createdAt: new Date(), updatedAt: new Date(),
  },
  {
    id: 'hotel-centro-historico',
    name: 'Hotel Boutique Centro Histórico',
    address: 'Donceles 90, Centro Histórico, CDMX',
    description: 'Encantador hotel boutique con un toque colonial y excelente servicio, cerca de atracciones culturales.',
    imageUrl: 'https://raw.githubusercontent.com/ia-satma/pagina-congresobma/main/images/hotels/hotel-centro-historico.jpg',
    website: 'https://hotelboutiquecentrohistorico.com',
    createdAt: new Date(), updatedAt: new Date(),
  },
];

/**
 * Fetches JSON data from a given URL (GitHub raw content).
 * @param url The URL to fetch data from.
 * @returns A Promise that resolves with the parsed JSON data, or null if an error occurs.
 */
async function fetchFromGitHub<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`Failed to fetch data from ${url}: ${response.statusText}`);
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching data from ${url}:`, error);
    return null;
  }
}

/**
 * Seeds the database with initial data.
 * Tries to fetch from GitHub, falls back to mock data if fetching fails.
 */
async function seed() {
  console.log('🌱 Seeding database...');

  const passwordHash = await bcrypt.hash('attendee', 10); // Common password for mock users

  // --- Users ---
  let usersToInsert: (typeof usersTable.$inferInsert)[] = MOCK_USERS.map(u => ({ ...u, passwordHash }));
  const fetchedUsers = await fetchFromGitHub<User[]>(GITHUB_DATA_PATHS.USERS);
  if (fetchedUsers) {
    console.log('Fetched users from GitHub.');
    // Merge fetched users with default admin, ensuring passwords are hashed
    usersToInsert = MOCK_USERS.filter(u => u.role === 'admin')
      .map(u => ({ ...u, passwordHash: bcrypt.hashSync('admin', 10) })) // Ensure admin has correct password hash
      .concat(fetchedUsers.map(u => ({ ...u, passwordHash, createdAt: new Date(), updatedAt: new Date() })));
  }

  // Ensure unique emails
  const userEmails = new Set<string>();
  usersToInsert = usersToInsert.filter(user => {
    if (userEmails.has(user.email)) {
      console.warn(`Duplicate user email found, skipping: ${user.email}`);
      return false;
    }
    userEmails.add(user.email);
    return true;
  });

  await db.insert(usersTable)
    .values(usersToInsert)
    .onConflictDoNothing({ target: usersTable.email });
  console.log(`✅ Seeded ${usersToInsert.length} users.`);


  // --- Attendees ---
  let attendeesToInsert: (typeof attendeesTable.$inferInsert)[] = MOCK_ATTENDEES;
  const fetchedAttendees = await fetchFromGitHub<Attendee[]>(GITHUB_DATA_PATHS.ATTENDEES);
  if (fetchedAttendees) {
    console.log('Fetched attendees from GitHub.');
    attendeesToInsert = fetchedAttendees.map(a => ({ ...a, createdAt: new Date(), updatedAt: new Date() }));
  }

  // Ensure unique emails
  const attendeeEmails = new Set<string>();
  attendeesToInsert = attendeesToInsert.filter(attendee => {
    if (attendeeEmails.has(attendee.email)) {
      console.warn(`Duplicate attendee email found, skipping: ${attendee.email}`);
      return false;
    }
    attendeeEmails.add(attendee.email);
    return true;
  });

  await db.insert(attendeesTable)
    .values(attendeesToInsert)
    .onConflictDoNothing({ target: attendeesTable.email });
  console.log(`✅ Seeded ${attendeesToInsert.length} attendees.`);

  // --- Speakers ---
  let speakersToInsert: (typeof speakersTable.$inferInsert)[] = MOCK_SPEAKERS;
  const fetchedSpeakers = await fetchFromGitHub<Speaker[]>(GITHUB_DATA_PATHS.SPEAKERS);
  if (fetchedSpeakers) {
    console.log('Fetched speakers from GitHub.');
    speakersToInsert = fetchedSpeakers.map(s => ({ ...s, createdAt: new Date(), updatedAt: new Date() }));
  }
  await db.insert(speakersTable)
    .values(speakersToInsert)
    .onConflictDoNothing({ target: speakersTable.id });
  console.log(`✅ Seeded ${speakersToInsert.length} speakers.`);

  // --- Sessions ---
  let sessionsToInsert: (typeof sessionsTable.$inferInsert)[] = MOCK_SESSIONS;
  const fetchedSessions = await fetchFromGitHub<Session[]>(GITHUB_DATA_PATHS.SESSIONS);
  if (fetchedSessions) {
    console.log('Fetched sessions from GitHub.');
    sessionsToInsert = fetchedSessions.map(s => ({ ...s, createdAt: new Date(), updatedAt: new Date() }));
  }
  await db.insert(sessionsTable)
    .values(sessionsToInsert)
    .onConflictDoNothing({ target: sessionsTable.id });
  console.log(`✅ Seeded ${sessionsToInsert.length} sessions.`);

  // --- Sponsors ---
  let sponsorsToInsert: (typeof sponsorsTable.$inferInsert)[] = MOCK_SPONSORS;
  const fetchedSponsors = await fetchFromGitHub<Sponsor[]>(GITHUB_DATA_PATHS.SPONSORS);
  if (fetchedSponsors) {
    console.log('Fetched sponsors from GitHub.');
    sponsorsToInsert = fetchedSponsors.map(s => ({ ...s, createdAt: new Date(), updatedAt: new Date() }));
  }
  await db.insert(sponsorsTable)
    .values(sponsorsToInsert)
    .onConflictDoNothing({ target: sponsorsTable.id });
  console.log(`✅ Seeded ${sponsorsToInsert.length} sponsors.`);

  // --- Ticket Options ---
  let ticketOptionsToInsert: (typeof ticketOptionsTable.$inferInsert)[] = MOCK_TICKET_OPTIONS;
  const fetchedTickets = await fetchFromGitHub<TicketOption[]>(GITHUB_DATA_PATHS.TICKETS);
  if (fetchedTickets) {
    console.log('Fetched ticket options from GitHub.');
    ticketOptionsToInsert = fetchedTickets.map(t => ({ ...t, createdAt: new Date(), updatedAt: new Date() }));
  }
  await db.insert(ticketOptionsTable)
    .values(ticketOptionsToInsert)
    .onConflictDoNothing({ target: ticketOptionsTable.id });
  console.log(`✅ Seeded ${ticketOptionsToInsert.length} ticket options.`);

  // --- Hotels ---
  let hotelsToInsert: (typeof hotelsTable.$inferInsert)[] = MOCK_HOTELS;
  const fetchedHotels = await fetchFromGitHub<Hotel[]>(GITHUB_DATA_PATHS.HOTELS);
  if (fetchedHotels) {
    console.log('Fetched hotels from GitHub.');
    hotelsToInsert = fetchedHotels.map(h => ({ ...h, createdAt: new Date(), updatedAt: new Date() }));
  }
  await db.insert(hotelsTable)
    .values(hotelsToInsert)
    .onConflictDoNothing({ target: hotelsTable.id });
  console.log(`✅ Seeded ${hotelsToInsert.length} hotels.`);


  // --- Attendee Favorite Sessions (initial favorites for mock attendee) ---
  const initialFavoriteSessions = MOCK_ATTENDEES[0].favoriteSessionIds?.map(sessionId => ({
    attendeeId: MOCK_ATTENDEES[0].id,
    sessionId: sessionId,
    favoritedAt: new Date(),
  }));

  if (initialFavoriteSessions && initialFavoriteSessions.length > 0) {
    // Check if sessions exist before inserting favorites
    const existingSessions = await db.query.sessionsTable.findMany({
      where: inArray(sessionsTable.id, initialFavoriteSessions.map(f => f.sessionId)),
      columns: {
        id: true
      }
    });
    const existingSessionIds = new Set(existingSessions.map(s => s.id));

    const validFavorites = initialFavoriteSessions.filter(f => existingSessionIds.has(f.sessionId));

    if (validFavorites.length > 0) {
      await db.insert(attendeeFavoriteSessionsTable)
        .values(validFavorites)
        .onConflictDoNothing();
      console.log(`✅ Seeded ${validFavorites.length} initial favorite sessions for mock attendee.`);
    } else {
      console.log('⚠️ No valid initial favorite sessions to seed for mock attendee.');
    }
  } else {
    console.log('No initial favorite sessions to seed for mock attendee.');
  }

  console.log('🌱 Database seeding complete!');
  // Cast process to `any` to resolve TypeScript error for `process.exit`
  (process as any).exit(0);
}

seed().catch((err) => {
  console.error('❌ Database seeding failed!', err);
  // Cast process to `any` to resolve TypeScript error for `process.exit`
  (process as any).exit(1);
});