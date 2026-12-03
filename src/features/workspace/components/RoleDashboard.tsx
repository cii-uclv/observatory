"use client";

import type { ReactNode } from "react";
import Link from "next/link";

import {
	Activity,
	ArrowRight,
	BarChart3,
	Bell,
	ClipboardCheck,
	Database,
	FileText,
	Newspaper,
	Repeat,
	ShieldCheck,
	Users,
} from "lucide-react";

import { Badge, Card, CardBody, CardHeader, CardTitle } from "@/components/ui";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { getWorkspaceRoleLabel } from "../const/roles";
import type { MockDashboard } from "../hooks/useMockDashboard";
import type { WorkspaceRole, WorkspaceSummary } from "../types";

import { DemoModeBadge } from "./DemoModeBadge";
import { EmptyState } from "./EmptyState";
import { KpiCard } from "./KpiCard";
import { PageHeader } from "./PageHeader";
import { RoleBadge } from "./RoleBadge";
import { WidgetCard } from "./WidgetCard";

interface KpiDefinition {
	label: string;
	hint?: string;
	tone?: "default" | "success" | "warning" | "info" | "destructive";
	icon: ReactNode;
	getValue: (summary: WorkspaceSummary) => number;
}

interface QuickAction {
	label: string;
	href: string;
}

interface DashboardView {
	subtitle: string;
	pendingTitle: string;
	pendingEmpty: string;
	kpis: KpiDefinition[];
	quickActions: QuickAction[];
}

const kpi = (
	label: string,
	icon: ReactNode,
	getValue: KpiDefinition["getValue"],
	options: { hint?: string; tone?: KpiDefinition["tone"] } = {}
): KpiDefinition => ({ label, icon, getValue, ...options });

const VIEWS: Record<WorkspaceRole, DashboardView> = {
	"USR-P": {
		subtitle: "Consulta los informes publicados, tus suscripciones y el estado de tu acreditación.",
		pendingTitle: "Informes recientes",
		pendingEmpty: "Todavía no hay informes publicados para mostrar.",
		kpis: [
			kpi(
				"Informes publicados",
				<Newspaper className="size-5" />,
				(s) => s.solicitudes.publicadas,
				{
					tone: "success",
				}
			),
			kpi(
				"Notificaciones sin leer",
				<Bell className="size-5" />,
				(s) => s.notificaciones.noLeidas,
				{
					tone: "warning",
				}
			),
			kpi("Fuentes activas", <Database className="size-5" />, (s) => s.fuentes.activas, {
				tone: "info",
			}),
		],
		quickActions: [
			{ label: "Mis suscripciones", href: "/panel/mi-cuenta/suscripciones" },
			{ label: "Solicitar acreditación INV-E", href: "/panel/mi-cuenta/solicitud-inv-e" },
			{ label: "Informes públicos", href: "/informes" },
		],
	},
	"INV-E": {
		subtitle: "Da seguimiento a tus solicitudes, acciones pendientes y reportes recurrentes.",
		pendingTitle: "Acciones pendientes",
		pendingEmpty: "No tienes acciones pendientes. Puedes crear una nueva solicitud.",
		kpis: [
			kpi("Solicitudes activas", <FileText className="size-5" />, (s) => s.solicitudes.activas),
			kpi("Publicadas", <Newspaper className="size-5" />, (s) => s.solicitudes.publicadas, {
				tone: "success",
			}),
			kpi(
				"En conciliación",
				<ShieldCheck className="size-5" />,
				(s) => s.solicitudes.enConciliacion,
				{
					tone: "warning",
				}
			),
			kpi("Recurrentes", <Repeat className="size-5" />, (s) => s.solicitudes.recurrentes, {
				tone: "info",
			}),
		],
		quickActions: [
			{ label: "Nueva solicitud", href: "/panel/solicitudes/nueva" },
			{ label: "Mis recurrencias", href: "/panel/recurrencias" },
			{ label: "Mis informes", href: "/panel/informes" },
		],
	},
	"GES-I": {
		subtitle: "Valida fuentes, revisa cosechas y mantén la calidad de los datos.",
		pendingTitle: "Cola de validación",
		pendingEmpty: "No hay fuentes pendientes de validación técnica o semántica.",
		kpis: [
			kpi(
				"En validación",
				<ClipboardCheck className="size-5" />,
				(s) => s.solicitudes.enValidacion,
				{
					tone: "warning",
				}
			),
			kpi("Fuentes preliminares", <Database className="size-5" />, (s) => s.fuentes.preliminares, {
				tone: "info",
			}),
			kpi("Fuentes activas", <ShieldCheck className="size-5" />, (s) => s.fuentes.activas, {
				tone: "success",
			}),
			kpi("Sin leer", <Bell className="size-5" />, (s) => s.notificaciones.noLeidas),
		],
		quickActions: [
			{ label: "Bandeja de validación", href: "/panel/validacion" },
			{ label: "Catálogo de fuentes", href: "/panel/fuentes" },
			{ label: "Cosechas recientes", href: "/panel/cosechas" },
		],
	},
	"ANA-S": {
		subtitle: "Convierte datos validados en análisis, tableros y borradores editoriales.",
		pendingTitle: "Solicitudes en análisis",
		pendingEmpty: "No hay solicitudes en análisis en este momento.",
		kpis: [
			kpi("En análisis", <BarChart3 className="size-5" />, (s) => s.solicitudes.enAnalisis, {
				tone: "info",
			}),
			kpi("En revisión", <FileText className="size-5" />, (s) => s.solicitudes.enRevision, {
				tone: "warning",
			}),
			kpi("Solicitudes activas", <Activity className="size-5" />, (s) => s.solicitudes.activas),
			kpi("Publicadas", <Newspaper className="size-5" />, (s) => s.solicitudes.publicadas, {
				tone: "success",
			}),
		],
		quickActions: [
			{ label: "Bandeja de análisis", href: "/panel/analisis" },
			{ label: "Dashboards", href: "/panel/dashboards" },
			{ label: "Borradores de informe", href: "/panel/informes" },
		],
	},
	"COM-C": {
		subtitle: "Revisa el rigor científico y publica informes y boletines.",
		pendingTitle: "Bandeja editorial",
		pendingEmpty: "No hay informes esperando revisión editorial.",
		kpis: [
			kpi("En revisión", <FileText className="size-5" />, (s) => s.solicitudes.enRevision, {
				tone: "warning",
			}),
			kpi("Publicadas", <Newspaper className="size-5" />, (s) => s.solicitudes.publicadas, {
				tone: "success",
			}),
			kpi("Sin leer", <Bell className="size-5" />, (s) => s.notificaciones.noLeidas),
		],
		quickActions: [
			{ label: "Bandeja editorial", href: "/panel/informes" },
			{ label: "Gestión de boletines", href: "/panel/boletines" },
		],
	},
	"DIR-E": {
		subtitle: "Resuelve conciliaciones, revisa prospectiva y supervisa el ranking y la auditoría.",
		pendingTitle: "Conciliaciones pendientes",
		pendingEmpty: "No hay conciliaciones pendientes de arbitraje.",
		kpis: [
			kpi(
				"Conciliaciones",
				<ShieldCheck className="size-5" />,
				(s) => s.solicitudes.enConciliacion,
				{
					tone: "warning",
				}
			),
			kpi("Solicitudes activas", <FileText className="size-5" />, (s) => s.solicitudes.activas),
			kpi("Eventos de auditoría", <Activity className="size-5" />, (s) => s.auditoria.total, {
				tone: "info",
			}),
			kpi("Sin leer", <Bell className="size-5" />, (s) => s.notificaciones.noLeidas),
		],
		quickActions: [
			{ label: "Conciliaciones", href: "/panel/conciliaciones" },
			{ label: "Solicitudes de rol", href: "/panel/solicitudes-rol" },
			{ label: "Ranking", href: "/panel/tendencias?tipo=ranking" },
			{ label: "Auditoría", href: "/panel/auditoria" },
		],
	},
	"ESP-T": {
		subtitle: "Explora tendencias, dashboards disponibles y coordina productos de prospectiva.",
		pendingTitle: "Solicitudes publicadas",
		pendingEmpty: "No hay publicaciones recientes para estudiar.",
		kpis: [
			kpi("Publicadas", <Newspaper className="size-5" />, (s) => s.solicitudes.publicadas, {
				tone: "success",
			}),
			kpi("Fuentes activas", <Database className="size-5" />, (s) => s.fuentes.activas, {
				tone: "info",
			}),
			kpi("Solicitudes activas", <Activity className="size-5" />, (s) => s.solicitudes.activas),
			kpi("Sin leer", <Bell className="size-5" />, (s) => s.notificaciones.noLeidas),
		],
		quickActions: [
			{ label: "Prospectiva", href: "/panel/prospectiva" },
			{ label: "Tendencias", href: "/panel/tendencias" },
			{ label: "Dashboards", href: "/panel/dashboards" },
			{ label: "Grupos de expertos", href: "/panel/grupos-expertos" },
		],
	},
	"ADM-S": {
		subtitle: "Supervisa usuarios, colas globales, auditoría y el estado general del sistema.",
		pendingTitle: "Colas globales",
		pendingEmpty: "No hay trabajo pendiente en las colas internas.",
		kpis: [
			kpi("Usuarios activos", <Users className="size-5" />, (s) => s.usuarios.activos, {
				tone: "info",
			}),
			kpi("Solicitudes activas", <FileText className="size-5" />, (s) => s.solicitudes.activas),
			kpi("Fuentes activas", <Database className="size-5" />, (s) => s.fuentes.activas, {
				tone: "success",
			}),
			kpi("Eventos de auditoría", <Activity className="size-5" />, (s) => s.auditoria.total, {
				tone: "warning",
			}),
		],
		quickActions: [
			{ label: "Usuarios", href: "/panel/administracion/usuarios" },
			{ label: "Roles y permisos", href: "/panel/administracion/roles" },
			{ label: "Catálogos", href: "/panel/administracion/catalogos" },
			{ label: "Auditoría", href: "/panel/auditoria" },
		],
	},
	"SIS-O": {
		subtitle: "Vista de lectura del estado del sistema simulado, sin acciones humanas.",
		pendingTitle: "Solicitudes en proceso automático",
		pendingEmpty: "No hay procesos automáticos pendientes.",
		kpis: [
			kpi("Solicitudes", <FileText className="size-5" />, (s) => s.solicitudes.total),
			kpi("Fuentes", <Database className="size-5" />, (s) => s.fuentes.total, { tone: "info" }),
			kpi("Historial", <Activity className="size-5" />, (s) => s.historial.total, {
				tone: "warning",
			}),
			kpi("Auditoría", <ShieldCheck className="size-5" />, (s) => s.auditoria.total, {
				tone: "success",
			}),
		],
		quickActions: [
			{ label: "Auditoría", href: "/panel/auditoria" },
			{ label: "Cosechas", href: "/panel/cosechas" },
			{ label: "Recurrencias", href: "/panel/recurrencias" },
		],
	},
};

const DEFAULT_VIEW = VIEWS["USR-P"];

function formatDate(value: string): string {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return new Intl.DateTimeFormat("es-CU", {
		day: "2-digit",
		month: "short",
		hour: "2-digit",
		minute: "2-digit",
	}).format(date);
}

interface RoleDashboardProps {
	role: WorkspaceRole;
	dashboard: MockDashboard | null;
	userName?: string;
}

export function RoleDashboard({ role, dashboard, userName }: RoleDashboardProps) {
	const view = VIEWS[role] ?? DEFAULT_VIEW;
	const today = new Intl.DateTimeFormat("es-CU", {
		weekday: "long",
		day: "numeric",
		month: "long",
		year: "numeric",
	}).format(new Date());

	return (
		<div className="space-y-6">
			<PageHeader
				title={userName ? `Hola, ${userName}` : "Panel de trabajo"}
				description={view.subtitle}
				breadcrumb={
					<p className="text-muted-foreground text-xs">
						{getWorkspaceRoleLabel(role)} · {role}
					</p>
				}
				meta={
					<>
						<span className="capitalize">{today}</span>
						<RoleBadge role={role} showCode={false} />
						{dashboard && (
							<Badge variant="outline" size="xs">
								{dashboard.summary.solicitudes.total} solicitudes en el sistema
							</Badge>
						)}
					</>
				}
				actions={
					<Link
						href={view.quickActions[0]?.href ?? "/panel"}
						className={cn(buttonVariants({ size: "sm" }), "gap-1")}
					>
						{view.quickActions[0]?.label ?? "Ir al panel"}
						<ArrowRight className="size-4" aria-hidden="true" />
					</Link>
				}
			/>

			<section
				aria-label="Indicadores del rol"
				className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
			>
				{view.kpis.map((definition) => (
					<KpiCard
						key={definition.label}
						label={definition.label}
						icon={definition.icon}
						tone={definition.tone}
						hint={definition.hint}
						value={dashboard ? definition.getValue(dashboard.summary) : "—"}
					/>
				))}
			</section>

			<div className="grid gap-4 lg:grid-cols-3">
				<div className="space-y-4 lg:col-span-2">
					<WidgetCard
						title={view.pendingTitle}
						description="Trabajo que requiere tu atención según el rol activo."
						actionLabel="Ver todo"
						actionHref={view.quickActions[0]?.href ?? "/panel"}
					>
						{!dashboard ? (
							<div className="space-y-2" aria-busy="true">
								{[0, 1, 2].map((index) => (
									<div key={index} className="bg-muted h-10 animate-pulse rounded-md" />
								))}
							</div>
						) : dashboard.pending.length === 0 ? (
							<EmptyState title="Sin pendientes" description={view.pendingEmpty} />
						) : (
							<ul className="divide-y">
								{dashboard.pending.map((item) => (
									<li key={item.id}>
										<Link
											href={item.href}
											className="hover:bg-accent -mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5 transition"
										>
											<div className="min-w-0">
												<p className="truncate text-sm font-medium">{item.title}</p>
												<p className="text-muted-foreground text-xs">
													{item.id} · {item.status}
												</p>
											</div>
											<ArrowRight
												className="text-muted-foreground size-4 shrink-0"
												aria-hidden="true"
											/>
										</Link>
									</li>
								))}
							</ul>
						)}
					</WidgetCard>

					<WidgetCard
						title="Actividad reciente"
						description="Últimos eventos registrados en la auditoría simulada."
					>
						{!dashboard ? (
							<div className="bg-muted h-24 animate-pulse rounded-md" aria-busy="true" />
						) : dashboard.activity.length === 0 ? (
							<EmptyState title="Sin actividad" description="Aún no hay eventos registrados." />
						) : (
							<ol className="space-y-3">
								{dashboard.activity.map((entry) => (
									<li key={entry.id} className="flex items-start gap-3">
										<span className="bg-info/10 text-info mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full">
											<Activity className="size-3.5" aria-hidden="true" />
										</span>
										<div className="min-w-0 flex-1">
											<p className="text-sm capitalize">{entry.text}</p>
											<p className="text-muted-foreground text-xs">
												{entry.actor} · {formatDate(entry.date)}
											</p>
										</div>
									</li>
								))}
							</ol>
						)}
					</WidgetCard>
				</div>

				<div className="space-y-4">
					<WidgetCard
						title="Accesos rápidos"
						description="Secciones frecuentes para el rol activo."
					>
						<ul className="space-y-1.5">
							{view.quickActions.map((action) => (
								<li key={action.href}>
									<Link
										href={action.href}
										className="hover:bg-accent hover:text-accent-foreground flex items-center justify-between gap-2 rounded-md px-2 py-2 text-sm font-medium transition"
									>
										{action.label}
										<ArrowRight className="size-4" aria-hidden="true" />
									</Link>
								</li>
							))}
						</ul>
					</WidgetCard>

					<Card padding="none">
						<CardHeader className="pb-2">
							<CardTitle className="text-base font-semibold">Contexto de prueba</CardTitle>
						</CardHeader>
						<CardBody className="space-y-2 pt-0 text-sm">
							<RoleBadge role={role} />
							<DemoModeBadge role={role} />
							<p className="text-muted-foreground text-xs">
								El rol efectivo solo cambia la vista. La autorización real sigue en el backend y los
								datos se comparten entre roles en el navegador.
							</p>
						</CardBody>
					</Card>
				</div>
			</div>

			{dashboard && role === "ADM-S" && (
				<WidgetCard title="Estado del sistema" description="Resumen operativo para administración.">
					<div className="grid gap-3 sm:grid-cols-3">
						<div className="bg-muted/50 rounded-md p-3">
							<p className="text-muted-foreground text-xs uppercase">Usuarios</p>
							<p className="text-lg font-semibold">
								{dashboard.summary.usuarios.activos}/{dashboard.summary.usuarios.total} activos
							</p>
						</div>
						<div className="bg-muted/50 rounded-md p-3">
							<p className="text-muted-foreground text-xs uppercase">Fuentes</p>
							<p className="text-lg font-semibold">
								{dashboard.summary.fuentes.activas}/{dashboard.summary.fuentes.total} activas
							</p>
						</div>
						<div className="bg-muted/50 rounded-md p-3">
							<p className="text-muted-foreground text-xs uppercase">Auditoría</p>
							<p className="text-lg font-semibold">{dashboard.summary.auditoria.total} eventos</p>
						</div>
					</div>
				</WidgetCard>
			)}
		</div>
	);
}
