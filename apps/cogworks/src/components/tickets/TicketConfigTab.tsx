import { ChannelPicker } from "@/components/discord/ChannelPicker";
import { ConfigSection } from "@/components/forms/ConfigSection";
import { SaveBar } from "@/components/forms/SaveBar";
import { StatusToggle } from "@/components/forms/StatusToggle";
import { SkeletonConfigTab } from "@/components/ui/LoadingSkeleton";
import { useSavedForm } from "@/hooks/useSavedForm";
import { useTicketConfig, useUpdateTicketConfig } from "@/hooks/useTickets";
import { changedFields } from "@/lib/utils";
import type { TicketConfig } from "@/types/tickets";
import { useCallback, useMemo } from "react";

interface TicketConfigTabProps {
	guildId: string;
}

type ConfigFormState = Pick<
	TicketConfig,
	| "channelId"
	| "categoryId"
	| "archiveForumId"
	| "adminOnlyMentionStaff"
	| "pingStaffOn18Verify"
	| "pingStaffOnBanAppeal"
>;

const DEFAULT_STATE: ConfigFormState = {
	channelId: null,
	categoryId: null,
	archiveForumId: null,
	adminOnlyMentionStaff: false,
	pingStaffOn18Verify: false,
	pingStaffOnBanAppeal: false,
};

const toForm = (config: TicketConfig): ConfigFormState => ({
	channelId: config.channelId,
	categoryId: config.categoryId,
	archiveForumId: config.archiveForumId,
	adminOnlyMentionStaff: config.adminOnlyMentionStaff,
	pingStaffOn18Verify: config.pingStaffOn18Verify,
	pingStaffOnBanAppeal: config.pingStaffOnBanAppeal,
});

/** What the switch does, readable before it's on. */
function autoCloseDescription(config: TicketConfig) {
	const id = config.autoCloseStatus ?? "resolved";
	const status = config.workflowStatuses?.find((s) => s.id === id)?.label ?? id;
	const days = config.autoCloseDays ?? 7;
	const hours = config.autoCloseWarningHours ?? 24;
	return `Closes a ticket in the "${status}" status after ${days} ${
		days === 1 ? "day" : "days"
	} without activity, with a warning ${hours} ${hours === 1 ? "hour" : "hours"} before`;
}

export function TicketConfigTab({ guildId }: TicketConfigTabProps) {
	const { data: config, isLoading } = useTicketConfig(guildId);
	const updateConfig = useUpdateTicketConfig(guildId);

	const loaded = useMemo(() => config && toForm(config), [config]);
	const { form, saved, setForm, isDirty, markSaved, discard } = useSavedForm(
		guildId,
		loaded,
		DEFAULT_STATE,
	);

	const handleSave = useCallback(() => {
		updateConfig.mutate(changedFields(form, saved), {
			onSuccess: () => markSaved(form),
		});
	}, [form, saved, updateConfig, markSaved]);

	if (isLoading) return <SkeletonConfigTab />;

	return (
		<div className="space-y-6">
			<ConfigSection
				title="Channel Settings"
				description="Configure where tickets are created and archived"
			>
				<ChannelPicker
					guildId={guildId}
					value={form.channelId}
					onChange={(channelId) => setForm((prev) => ({ ...prev, channelId }))}
					filter="text"
					label="Ticket Channel"
					placeholder="Select ticket channel"
					clearable
					disabled={updateConfig.isPending}
				/>
				<ChannelPicker
					guildId={guildId}
					value={form.categoryId}
					onChange={(categoryId) => setForm((prev) => ({ ...prev, categoryId }))}
					filter="category"
					label="Ticket Category"
					placeholder="Select ticket category"
					clearable
					disabled={updateConfig.isPending}
				/>
				<div>
					<ChannelPicker
						guildId={guildId}
						value={form.archiveForumId}
						onChange={(archiveForumId) => setForm((prev) => ({ ...prev, archiveForumId }))}
						filter="forum"
						label="Archive Forum"
						placeholder="Select archive forum"
						clearable
						disabled={updateConfig.isPending}
					/>
					<p className="text-xs text-muted-foreground mt-1.5">
						Closed tickets are saved here. Tickets can't be closed without it. Members who already
						have an archive post keep using that one.
					</p>
				</div>
			</ConfigSection>

			<ConfigSection
				title="Staff Notifications"
				description="Configure when staff members are notified"
			>
				<StatusToggle
					enabled={form.adminOnlyMentionStaff}
					onChange={(adminOnlyMentionStaff) =>
						setForm((prev) => ({ ...prev, adminOnlyMentionStaff }))
					}
					label="Admin-Only Staff Mentions"
					description="Only admins can @mention staff in tickets"
					disabled={updateConfig.isPending}
				/>
				<StatusToggle
					enabled={form.pingStaffOn18Verify}
					onChange={(pingStaffOn18Verify) => setForm((prev) => ({ ...prev, pingStaffOn18Verify }))}
					label="Ping on 18+ Verification"
					description="Ping staff when a user opens a 18+ verification ticket"
					disabled={updateConfig.isPending}
				/>
				<StatusToggle
					enabled={form.pingStaffOnBanAppeal}
					onChange={(pingStaffOnBanAppeal) =>
						setForm((prev) => ({ ...prev, pingStaffOnBanAppeal }))
					}
					label="Ping on Ban Appeals"
					description="Ping staff when a user opens a ban appeal ticket"
					disabled={updateConfig.isPending}
				/>
			</ConfigSection>

			{/* Workflow Management */}
			{config && (
				<ConfigSection
					title="Workflow"
					description="Configure ticket statuses and auto-close behavior"
				>
					<StatusToggle
						enabled={config.enableWorkflow ?? false}
						onChange={(enableWorkflow) => {
							updateConfig.mutate({ enableWorkflow });
						}}
						label="Enable Workflow"
						description="Use custom statuses for ticket lifecycle management"
						disabled={updateConfig.isPending}
					/>

					{config.enableWorkflow && (
						<div className="space-y-4 pt-2">
							{/* Current statuses */}
							<div>
								<p className="text-sm font-medium mb-2">Workflow Statuses</p>
								{(config.workflowStatuses ?? []).length > 0 ? (
									<div className="flex flex-wrap gap-2">
										{(config.workflowStatuses ?? []).map((ws) => (
											<span
												key={ws.id}
												className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border text-sm"
											>
												<span>{ws.emoji}</span>
												<span style={{ color: ws.color }}>{ws.label}</span>
											</span>
										))}
									</div>
								) : (
									<p className="text-sm text-muted-foreground">
										No custom statuses configured. Default statuses (Open, In Progress, Awaiting
										Response, Resolved, Closed) will be used.
									</p>
								)}
							</div>

							{/* Auto-close settings */}
							<div className="space-y-3 pt-2 border-t border-border">
								<StatusToggle
									enabled={config.autoCloseEnabled ?? false}
									onChange={(autoCloseEnabled) => {
										updateConfig.mutate({ autoCloseEnabled });
									}}
									label="Auto-Close"
									description={autoCloseDescription(config)}
									disabled={updateConfig.isPending}
								/>
							</div>
						</div>
					)}
				</ConfigSection>
			)}

			<SaveBar
				isDirty={isDirty}
				isLoading={updateConfig.isPending}
				onSave={handleSave}
				onDiscard={discard}
			/>
		</div>
	);
}
