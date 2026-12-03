import {
	Compass,
	Database,
	FlaskConical,
	LineChart,
	Megaphone,
	ShieldCheck,
	Telescope,
	UserRound,
} from "lucide-react";

import type { RoleCategory, SystemRole } from "../types";

export const ROLE_CATEGORIES: readonly RoleCategory[] = [
	{
		id: "public",
		title: "Participación pública",
		description:
			"Acceso abierto para consultar información y una ruta de acreditación para investigadores externos.",
	},
	{
		id: "institutional",
		title: "Operación institucional",
		description:
			"Equipos que gestionan fuentes, producen análisis y preparan la información para su publicación.",
	},
	{
		id: "leadership",
		title: "Dirección y administración",
		description: "Gobierno estratégico, arbitraje de criterios y administración de la plataforma.",
	},
];

export const SYSTEM_ROLES: readonly SystemRole[] = [
	{
		code: "USR-P",
		name: "Usuario Público",
		category: "public",
		summary:
			"Explora la información abierta del Observatorio y puede solicitar el ascenso a Investigador Externo.",
		capabilities: [
			"Consulta informes públicos y busca información.",
			"Gestiona suscripciones y sugerencias de temas.",
			"Solicita convertirse en Investigador Externo.",
		],
		boundaries: ["No propone fuentes ni solicita informes específicos."],
		access: "public",
		accessLabel: "Acceso público",
		icon: UserRound,
	},
	{
		code: "INV-E",
		name: "Investigador Externo",
		category: "public",
		summary: "Aporta fuentes externas y accede a informes públicos y solicitudes específicas.",
		capabilities: [
			"Propone nuevas fuentes para monitoreo.",
			"Solicita informes y descarga los permitidos.",
			"Acepta o discrepa rechazos de pertinencia.",
			"Agrega observaciones a los resultados.",
		],
		boundaries: ["No valida fuentes ni participa en la revisión editorial."],
		access: "external",
		accessLabel: "Acceso externo acreditado",
		requestable: true,
		featured: true,
		icon: FlaskConical,
	},
	{
		code: "GES-I",
		name: "Gestor de Información",
		category: "institutional",
		summary: "Cuida la calidad de las fuentes: acceso técnico, normalización y pertinencia.",
		capabilities: [
			"Valida que las fuentes sean accesibles y procesables.",
			"Normaliza metadatos, deduplica y mantiene vocabularios.",
			"Evalúa pertinencia y solicita fuentes adicionales.",
		],
		boundaries: ["No redacta informes ni publica contenido científico."],
		access: "institutional",
		accessLabel: "Acceso institucional",
		icon: Database,
	},
	{
		code: "ANA-S",
		name: "Analista Senior",
		category: "institutional",
		summary: "Convierte datos validados en análisis, tableros y borradores de informe.",
		capabilities: [
			"Ejecuta modelos predictivos y minería de texto.",
			"Construye tableros y alertas.",
			"Prepara borradores de informes para revisión.",
		],
		boundaries: ["No valida fuentes ni autoriza la publicación final."],
		access: "institutional",
		accessLabel: "Acceso institucional",
		icon: LineChart,
	},
	{
		code: "ESP-T",
		name: "Especialista Temático",
		category: "institutional",
		summary: "Detecta tendencias y conecta conocimiento experto alrededor de los datos.",
		capabilities: [
			"Realiza vigilancia temática y benchmarking.",
			"Coordina grupos de expertos y webinars.",
			"Sugiere ajustes de búsqueda a investigación y análisis.",
		],
		boundaries: ["No valida datos ni metadatos; trabaja sobre análisis ya preparados."],
		access: "institutional",
		accessLabel: "Acceso institucional",
		icon: Telescope,
	},
	{
		code: "COM-01",
		name: "Comunicador Científico",
		category: "institutional",
		summary: "Revisa el rigor científico y convierte el análisis en contenido publicable.",
		capabilities: [
			"Valida contenido científico y debates.",
			"Revisa colaboraciones y requerimientos de edición.",
			"Publica boletines e informes aprobados.",
		],
		boundaries: ["No modifica datos ni sustituye el análisis técnico."],
		access: "institutional",
		accessLabel: "Acceso institucional",
		icon: Megaphone,
	},
	{
		code: "DIR-01",
		name: "Director Estratégico",
		category: "leadership",
		summary: "Define prioridades estratégicas, aprueba altas y arbitra conflictos de pertinencia.",
		capabilities: [
			"Aprueba solicitudes estratégicas y publicaciones externas.",
			"Define indicadores y políticas de información.",
			"Resuelve conciliaciones entre investigación y gestión.",
		],
		boundaries: ["No opera la validación diaria de fuentes."],
		access: "strategic",
		accessLabel: "Acceso de dirección",
		icon: Compass,
	},
	{
		code: "ADM-S",
		name: "Administrador del Sistema",
		category: "leadership",
		summary: "Administra la plataforma, las cuentas y la configuración general del sistema.",
		capabilities: [
			"Gestiona usuarios, roles y permisos.",
			"Supervisa registros de actividad y copias de seguridad.",
			"Configura parámetros operativos del Observatorio.",
		],
		boundaries: ["No sustituye la validación técnica ni la revisión científica."],
		access: "strategic",
		accessLabel: "Acceso de administración",
		icon: ShieldCheck,
	},
];

export function getRolesByCategory(category: RoleCategory["id"]): readonly SystemRole[] {
	return SYSTEM_ROLES.filter((role) => role.category === category);
}
