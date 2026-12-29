import { Layout } from "@/components/layout";
import { usePageTitle } from "@/hooks/usePageTitle";
import { UNAVAILABLE_MODULES, isModuleAvailable } from "@/lib/constants";
import { CommandsPage } from "@/pages/CommandsPage";
import { FeaturesPage } from "@/pages/FeaturesPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { StatusPage } from "@/pages/StatusPage";
import { Button } from "@ninsys/ui/components";
import { PageTransition } from "@ninsys/ui/components/animations";
import { Construction } from "lucide-react";
import { type ReactNode, Suspense, lazy, useEffect } from "react";
import { Link, Navigate, Outlet, Route, Routes, useLocation, useParams } from "react-router-dom";

// Lazy-loaded dashboard pages
const LoginPage = lazy(() =>
	import("@/pages/auth/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const GuildSelectorPage = lazy(() =>
	import("@/pages/dashboard/GuildSelectorPage").then((m) => ({
		default: m.GuildSelectorPage,
	})),
);
const OverviewPage = lazy(() =>
	import("@/pages/dashboard/OverviewPage").then((m) => ({
		default: m.OverviewPage,
	})),
);
const ConfigPage = lazy(() =>
	import("@/pages/dashboard/ConfigPage").then((m) => ({
		default: m.ConfigPage,
	})),
);
const TicketsPage = lazy(() =>
	import("@/pages/dashboard/TicketsPage").then((m) => ({
		default: m.TicketsPage,
	})),
);
const ApplicationsPage = lazy(() =>
	import("@/pages/dashboard/ApplicationsPage").then((m) => ({
		default: m.ApplicationsPage,
	})),
);
const AnnouncementsPage = lazy(() =>
	import("@/pages/dashboard/AnnouncementsPage").then((m) => ({
		default: m.AnnouncementsPage,
	})),
);
const MemoryPage = lazy(() =>
	import("@/pages/dashboard/MemoryPage").then((m) => ({
		default: m.MemoryPage,
	})),
);
const RulesPage = lazy(() =>
	import("@/pages/dashboard/RulesPage").then((m) => ({
		default: m.RulesPage,
	})),
);
const ReactionRolesPage = lazy(() =>
	import("@/pages/dashboard/ReactionRolesPage").then((m) => ({
		default: m.ReactionRolesPage,
	})),
);
const BaitChannelPage = lazy(() =>
	import("@/pages/dashboard/BaitChannelPage").then((m) => ({
		default: m.BaitChannelPage,
	})),
);
const RolesPage = lazy(() =>
	import("@/pages/dashboard/RolesPage").then((m) => ({
		default: m.RolesPage,
	})),
);
const AdminBotStatusPage = lazy(() =>
	import("@/pages/admin/AdminBotStatusPage").then((m) => ({
		default: m.AdminBotStatusPage,
	})),
);
const DataExportPage = lazy(() =>
	import("@/pages/dashboard/DataExportPage").then((m) => ({
		default: m.DataExportPage,
	})),
);
const XpPage = lazy(() => import("@/pages/dashboard/XpPage").then((m) => ({ default: m.XpPage })));
const StarboardPage = lazy(() =>
	import("@/pages/dashboard/StarboardPage").then((m) => ({
		default: m.StarboardPage,
	})),
);
const EventsPage = lazy(() =>
	import("@/pages/dashboard/EventsPage").then((m) => ({
		default: m.EventsPage,
	})),
);
const ServerAnalyticsPage = lazy(() =>
	import("@/pages/dashboard/ServerAnalyticsPage").then((m) => ({
		default: m.ServerAnalyticsPage,
	})),
);
const OnboardingPage = lazy(() =>
	import("@/pages/dashboard/OnboardingPage").then((m) => ({
		default: m.OnboardingPage,
	})),
);
const SlaPage = lazy(() =>
	import("@/pages/dashboard/SlaPage").then((m) => ({ default: m.SlaPage })),
);
const RoutingPage = lazy(() =>
	import("@/pages/dashboard/RoutingPage").then((m) => ({
		default: m.RoutingPage,
	})),
);
const IncidentsPage = lazy(() =>
	import("@/pages/dashboard/IncidentsPage").then((m) => ({
		default: m.IncidentsPage,
	})),
);
const SystemSettingsPage = lazy(() =>
	import("@/pages/dashboard/SystemSettingsPage").then((m) => ({
		default: m.SystemSettingsPage,
	})),
);
const ApplicationWorkflowPage = lazy(() =>
	import("@/pages/dashboard/ApplicationWorkflowPage").then((m) => ({
		default: m.ApplicationWorkflowPage,
	})),
);
const PermissionsPage = lazy(() =>
	import("@/pages/dashboard/PermissionsPage").then((m) => ({
		default: m.PermissionsPage,
	})),
);

// Lazy-loaded doc pages
const DocsIndexPage = lazy(() =>
	import("@/pages/docs/DocsIndexPage").then((m) => ({
		default: m.DocsIndexPage,
	})),
);
const PrivacyPage = lazy(() =>
	import("@/pages/docs/PrivacyPage").then((m) => ({
		default: m.PrivacyPage,
	})),
);
const TermsPage = lazy(() =>
	import("@/pages/docs/TermsPage").then((m) => ({ default: m.TermsPage })),
);
const AdminGuidePage = lazy(() =>
	import("@/pages/docs/AdminGuidePage").then((m) => ({
		default: m.AdminGuidePage,
	})),
);
const CommandsDocPage = lazy(() =>
	import("@/pages/docs/CommandsDocPage").then((m) => ({
		default: m.CommandsDocPage,
	})),
);
const ChangelogPage = lazy(() =>
	import("@/pages/docs/ChangelogPage").then((m) => ({
		default: m.ChangelogPage,
	})),
);

const ArchiveViewerPage = lazy(() =>
	import("@/pages/ArchiveViewerPage").then((m) => ({
		default: m.ArchiveViewerPage,
	})),
);

// Lazy-loaded admin pages
const AdminDashboardPage = lazy(() =>
	import("@/pages/admin/AdminDashboardPage").then((m) => ({
		default: m.AdminDashboardPage,
	})),
);
const AdminServersPage = lazy(() =>
	import("@/pages/admin/AdminServersPage").then((m) => ({
		default: m.AdminServersPage,
	})),
);
const AdminAnalyticsPage = lazy(() =>
	import("@/pages/admin/AdminAnalyticsPage").then((m) => ({
		default: m.AdminAnalyticsPage,
	})),
);
const AdminHealthPage = lazy(() =>
	import("@/pages/admin/AdminHealthPage").then((m) => ({
		default: m.AdminHealthPage,
	})),
);
const AdminToolsPage = lazy(() =>
	import("@/pages/admin/AdminToolsPage").then((m) => ({
		default: m.AdminToolsPage,
	})),
);
const AdminErrorsPage = lazy(() =>
	import("@/pages/admin/AdminErrorsPage").then((m) => ({
		default: m.AdminErrorsPage,
	})),
);
const AdminRateLimitsPage = lazy(() =>
	import("@/pages/admin/AdminRateLimitsPage").then((m) => ({
		default: m.AdminRateLimitsPage,
	})),
);
const AdminServerEventsPage = lazy(() =>
	import("@/pages/admin/AdminServerEventsPage").then((m) => ({
		default: m.AdminServerEventsPage,
	})),
);

// Layout wrappers and auth guards
import { AdminLayout } from "@/components/admin/AdminLayout";
import { SuperAdminRoute } from "@/components/admin/SuperAdminRoute";
import { GuildRoute } from "@/components/auth/GuildRoute";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

function LoadingFallback() {
	return (
		<div className="min-h-screen flex items-center justify-center bg-background">
			<div className="flex flex-col items-center gap-4">
				<div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
				<p className="text-sm text-muted-foreground">Loading...</p>
			</div>
		</div>
	);
}

/** Shown on direct links to a module whose bot backend has not shipped yet. */
function ModuleUnavailablePage({ label }: { label: string }) {
	const { guildId } = useParams<{ guildId: string }>();
	usePageTitle(label);

	return (
		<div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
			<Construction className="h-12 w-12 text-muted-foreground/50 mb-4" />
			<h1 className="text-2xl font-semibold mb-2">{label} isn't in the dashboard yet</h1>
			<p className="text-sm text-muted-foreground max-w-md mb-6">
				This page isn't connected to the bot yet. It will show up in the sidebar as soon as it's
				ready.
			</p>
			<Link to={guildId ? `/dashboard/${guildId}` : "/dashboard"}>
				<Button variant="outline">Back to dashboard</Button>
			</Link>
		</div>
	);
}

/** The module's page, or the placeholder while it is listed in UNAVAILABLE_MODULES. */
function moduleRoute(module: string, page: ReactNode): ReactNode {
	if (isModuleAvailable(module)) return page;
	return <ModuleUnavailablePage label={UNAVAILABLE_MODULES[module] ?? module} />;
}

function ScrollToTop() {
	const { pathname } = useLocation();
	useEffect(() => {
		window.scrollTo(0, 0);
	}, [pathname]);
	return null;
}

export default function App() {
	return (
		<>
			<ScrollToTop />
			<Suspense fallback={<LoadingFallback />}>
				<Routes>
					{/* Landing pages — eagerly loaded with layout */}
					<Route
						element={
							<Layout>
								<PageTransition>
									<Outlet />
								</PageTransition>
							</Layout>
						}
					>
						<Route path="/" element={<HomePage />} />
						<Route path="/features" element={<FeaturesPage />} />
						<Route path="/commands" element={<CommandsPage />} />
						<Route path="/status" element={<StatusPage />} />
						<Route path="/archive-viewer" element={<ArchiveViewerPage />} />
					</Route>

					{/* Doc pages — lazy loaded with layout */}
					<Route
						element={
							<Layout>
								<PageTransition>
									<Outlet />
								</PageTransition>
							</Layout>
						}
					>
						<Route path="/docs" element={<DocsIndexPage />} />
						<Route path="/docs/privacy" element={<PrivacyPage />} />
						<Route path="/docs/terms" element={<TermsPage />} />
						<Route path="/docs/admin-guide" element={<AdminGuidePage />} />
						<Route path="/docs/commands" element={<CommandsDocPage />} />
						<Route path="/docs/changelog" element={<ChangelogPage />} />
					</Route>

					{/* Auth pages */}
					<Route
						path="/login"
						element={
							<PageTransition>
								<LoginPage />
							</PageTransition>
						}
					/>

					{/* Dashboard pages — lazy loaded, protected */}
					<Route
						path="/dashboard"
						element={
							<ProtectedRoute>
								<Outlet />
							</ProtectedRoute>
						}
					>
						<Route index element={<GuildSelectorPage />} />
						<Route path="incidents" element={moduleRoute("incidents", <IncidentsPage />)} />

						<Route
							path=":guildId"
							element={
								<GuildRoute>
									<DashboardLayout>
										<Outlet />
									</DashboardLayout>
								</GuildRoute>
							}
						>
							<Route index element={<OverviewPage />} />
							<Route path="config" element={<ConfigPage />} />
							<Route path="tickets" element={<TicketsPage />} />
							<Route path="applications" element={<ApplicationsPage />} />
							<Route path="announcements" element={<AnnouncementsPage />} />
							<Route path="memory" element={<MemoryPage />} />
							<Route path="rules" element={<RulesPage />} />
							<Route path="reaction-roles" element={<ReactionRolesPage />} />
							<Route path="bait-channel" element={<BaitChannelPage />} />
							<Route path="roles" element={<RolesPage />} />
							<Route path="systems" element={<SystemSettingsPage />} />
							<Route path="data" element={<DataExportPage />} />
							<Route path="xp" element={moduleRoute("xp", <XpPage />)} />
							<Route path="starboard" element={moduleRoute("starboard", <StarboardPage />)} />
							<Route path="events" element={moduleRoute("events", <EventsPage />)} />
							<Route path="server-analytics" element={<ServerAnalyticsPage />} />
							<Route path="onboarding" element={moduleRoute("onboarding", <OnboardingPage />)} />
							<Route path="sla" element={moduleRoute("sla", <SlaPage />)} />
							<Route path="routing" element={moduleRoute("routing", <RoutingPage />)} />
							<Route path="app-workflow" element={<ApplicationWorkflowPage />} />
							<Route path="permissions" element={<PermissionsPage />} />
							<Route path="*" element={<Navigate to=".." replace />} />
						</Route>
					</Route>

					{/* Super Admin — owner + TOTP protected */}
					<Route
						path="/admin"
						element={
							<SuperAdminRoute>
								<AdminLayout />
							</SuperAdminRoute>
						}
					>
						<Route index element={<AdminDashboardPage />} />
						<Route path="servers" element={<AdminServersPage />} />
						<Route path="analytics" element={<AdminAnalyticsPage />} />
						<Route path="health" element={<AdminHealthPage />} />
						<Route path="bot-status" element={<AdminBotStatusPage />} />
						<Route path="errors" element={<AdminErrorsPage />} />
						<Route path="rate-limits" element={<AdminRateLimitsPage />} />
						<Route path="server-events" element={<AdminServerEventsPage />} />
						<Route path="tools" element={<AdminToolsPage />} />
						<Route path="*" element={<Navigate to="/admin" replace />} />
					</Route>

					{/* Catch-all */}
					<Route
						path="*"
						element={
							<Layout>
								<PageTransition>
									<NotFoundPage />
								</PageTransition>
							</Layout>
						}
					/>
				</Routes>
			</Suspense>
		</>
	);
}
