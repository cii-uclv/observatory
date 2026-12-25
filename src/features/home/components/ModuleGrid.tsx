import Link from "next/link";

import {
	AlertTriangle,
	BarChart3,
	Brain,
	Compass,
	Database,
	FileText,
	Map,
	Settings,
} from "lucide-react";

const modules = [
	{
		title: "Buscador Inteligente",
		icon: Compass,
		description: "Localización avanzada de documentación técnica y datos históricos mediante IA.",
	},
	{
		title: "Geoportal de Cuba",
		icon: Map,
		description: "Visualización espacial de la infraestructura energética y recursos minerales.",
	},
	{
		title: "Estadísticas",
		icon: BarChart3,
		description: "Dashboards interactivos y visualización de indicadores clave del sector.",
	},
	{
		title: "Boletines Temáticos",
		icon: FileText,
		description: "Publicaciones periódicas sobre el estado y tendencias de la energía y minas.",
	},
	{
		title: "Gestión IA",
		icon: Brain,
		description: "Herramientas de predicción y modelado de datos mediante redes neuronales.",
	},
	{
		title: "Alertas Críticas",
		icon: AlertTriangle,
		description: "Monitoreo de umbrales críticos y gestión de contingencias en tiempo real.",
		isUrgent: true,
	},
	{
		title: "Registro de Fuentes",
		icon: Database,
		description: "Control y validación de las fuentes de datos primarias integradas al sistema.",
	},
	{
		title: "Administración",
		icon: Settings,
		description: "Configuración del sistema, roles de usuario y auditoría de seguridad.",
	},
];

export const ModuleGrid = () => {
	return (
		<section className="bg-background border-border border-b py-20" id="modulos">
			<div className="mx-auto max-w-7xl px-6">
				<div className="border-border grid gap-6 border-b pb-10 md:grid-cols-[auto_1fr] md:items-end">
					<p className="section-index">01 / Módulos</p>
					<div className="max-w-3xl">
						<h2 className="font-display text-foreground text-3xl font-bold tracking-[-0.03em] md:text-4xl">
							Módulos estratégicos y operativos
						</h2>
						<p className="text-muted-foreground mt-4 max-w-2xl text-base leading-relaxed">
							Acceda de forma segura a las herramientas de análisis, monitoreo y gestión del sector
							minero-energético nacional.
						</p>
					</div>
				</div>

				<div className="border-border bg-border mt-10 grid grid-cols-1 gap-px border sm:grid-cols-2 xl:grid-cols-4">
					{modules.map((item, index) => (
						<Link
							key={item.title}
							href="/"
							className={`group bg-card hover:bg-surface-2 relative flex flex-col p-6 transition-colors ${
								item.isUrgent ? "bg-signal-soft/30" : ""
							}`}
						>
							<div className="mb-8 flex items-start justify-between gap-4">
								<span className="section-index">{String(index + 1).padStart(2, "0")}</span>
								<span
									className={`flex h-10 w-10 items-center justify-center rounded-md border transition-colors ${
										item.isUrgent
											? "border-primary/40 bg-primary text-primary-foreground"
											: "border-border bg-surface-1 text-primary group-hover:border-primary/40"
									}`}
								>
									<item.icon className="size-4" aria-hidden="true" />
								</span>
							</div>
							<h3
								className={`text-lg font-semibold tracking-tight ${item.isUrgent ? "text-primary" : "text-foreground"}`}
							>
								{item.title}
							</h3>
							<p className="text-muted-foreground mt-3 text-sm leading-relaxed">
								{item.description}
							</p>
							<span
								className="bg-primary mt-6 h-px w-8 origin-left scale-x-40 transition-transform duration-200 group-hover:scale-x-100"
								aria-hidden="true"
							/>
						</Link>
					))}
				</div>
			</div>
		</section>
	);
};
