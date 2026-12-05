import type { CatalogDefinition, CatalogKey } from "./types";

/**
 * Catalog collections surfaced by UI-ADM-06 and consumed by form/filter hooks.
 * Order mirrors `docs/modules/17-catalogos-datos-maestros.md` §3.
 */
export const CATALOG_DEFINITIONS: CatalogDefinition[] = [
	{
		key: "tipos_fuente",
		label: "Tipos de fuente",
		description: "Clasificación de fuentes por contenido (8 tipos maestros).",
		itemLabel: "tipo de fuente",
	},
	{
		key: "ejes_tematicos",
		label: "Ejes temáticos",
		description: "Clasificación temática de fuentes y suscripciones.",
		itemLabel: "eje temático",
	},
	{
		key: "estados_solicitud",
		label: "Estados de solicitud",
		description: "Estados con orden, actor responsable, SLA y finalidad.",
		itemLabel: "estado de solicitud",
	},
	{
		key: "tipos_protocolo",
		label: "Protocolos",
		description: "Protocolos de intercambio y su capacidad de paginación.",
		itemLabel: "protocolo",
	},
	{
		key: "estados_recurso",
		label: "Estados de recurso",
		description: "Estados de una fuente y si permite cosecha.",
		itemLabel: "estado de recurso",
	},
	{
		key: "periodicidades",
		label: "Periodicidades",
		description: "Periodicidades con su equivalencia en días.",
		itemLabel: "periodicidad",
	},
	{
		key: "niveles_prioridad",
		label: "Prioridades",
		description: "Niveles de prioridad para solicitudes.",
		itemLabel: "prioridad",
	},
	{
		key: "estados_publicacion",
		label: "Estados de publicación",
		description: "Ciclo editorial de informes y boletines.",
		itemLabel: "estado de publicación",
	},
	{
		key: "niveles_acceso_informe",
		label: "Niveles de acceso a informe",
		description: "Restricciones de acceso a informes publicados.",
		itemLabel: "nivel de acceso",
	},
	{
		key: "tipos_evento_notificacion",
		label: "Eventos de notificación",
		description: "Eventos que generan notificaciones y su destinatario.",
		itemLabel: "evento de notificación",
	},
	{
		key: "tipos_objetivo_suscripcion",
		label: "Objetivos de suscripción",
		description: "Tipos de objetivo que puede seguir una suscripción.",
		itemLabel: "objetivo de suscripción",
	},
	{
		key: "canales_notificacion",
		label: "Canales de notificación",
		description: "Canales disponibles para entregar notificaciones.",
		itemLabel: "canal de notificación",
	},
	{
		key: "frecuencias_suscripcion",
		label: "Frecuencias de suscripción",
		description: "Frecuencias de envío de reportes de suscripción.",
		itemLabel: "frecuencia",
	},
	{
		key: "palabras_clave",
		label: "Palabras clave",
		description: "Vocabulario compartido para filtrar y suscribirse.",
		itemLabel: "palabra clave",
	},
];

const CATALOG_DEFINITION_MAP = new Map<CatalogKey, CatalogDefinition>(
	CATALOG_DEFINITIONS.map((definition) => [definition.key, definition])
);

export function getCatalogDefinition(key: CatalogKey): CatalogDefinition {
	const definition = CATALOG_DEFINITION_MAP.get(key);
	if (!definition) {
		throw new Error(`Catálogo desconocido: ${key}.`);
	}
	return definition;
}

export function isCatalogKey(value: string): value is CatalogKey {
	return CATALOG_DEFINITION_MAP.has(value as CatalogKey);
}

export const DEFAULT_CATALOG_KEY: CatalogKey = "tipos_fuente";
