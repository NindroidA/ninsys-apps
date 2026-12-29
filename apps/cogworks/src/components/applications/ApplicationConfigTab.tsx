import { ChannelPicker } from "@/components/discord/ChannelPicker";
import { ConfigSection } from "@/components/forms/ConfigSection";
import { SaveBar } from "@/components/forms/SaveBar";
import { SkeletonConfigTab } from "@/components/ui/LoadingSkeleton";
import { useApplicationConfig, useUpdateApplicationConfig } from "@/hooks/useApplications";
import { useSavedForm } from "@/hooks/useSavedForm";
import type { ApplicationConfig } from "@/types/applications";
import { useCallback, useMemo } from "react";

interface ApplicationConfigTabProps {
	guildId: string;
}

type ConfigFormState = Pick<ApplicationConfig, "channelId" | "categoryId" | "archiveForumId">;

const DEFAULT_STATE: ConfigFormState = {
	channelId: null,
	categoryId: null,
	archiveForumId: null,
};

export function ApplicationConfigTab({ guildId }: ApplicationConfigTabProps) {
	const { data: config, isLoading } = useApplicationConfig(guildId);
	const updateConfig = useUpdateApplicationConfig(guildId);

	const loaded = useMemo<ConfigFormState | null>(
		() =>
			config
				? {
						channelId: config.channelId,
						categoryId: config.categoryId,
						archiveForumId: config.archiveForumId,
					}
				: null,
		[config],
	);
	const { form, setForm, isDirty, markSaved, discard } = useSavedForm(
		guildId,
		loaded,
		DEFAULT_STATE,
	);

	const handleSave = useCallback(() => {
		updateConfig.mutate(form, {
			onSuccess: () => markSaved(form),
		});
	}, [form, updateConfig, markSaved]);

	if (isLoading) return <SkeletonConfigTab />;

	return (
		<div className="space-y-6">
			<ConfigSection
				title="Channel Settings"
				description="Configure where applications are managed"
			>
				<ChannelPicker
					guildId={guildId}
					value={form.channelId}
					onChange={(channelId) => setForm((prev) => ({ ...prev, channelId }))}
					filter="text"
					label="Application Channel"
					placeholder="Select application channel"
					clearable
					disabled={updateConfig.isPending}
				/>
				<ChannelPicker
					guildId={guildId}
					value={form.categoryId}
					onChange={(categoryId) => setForm((prev) => ({ ...prev, categoryId }))}
					filter="category"
					label="Application Category"
					placeholder="Select application category"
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
						Closed applications are saved here. Applications can't be closed without it.
					</p>
				</div>
			</ConfigSection>

			<SaveBar
				isDirty={isDirty}
				isLoading={updateConfig.isPending}
				onSave={handleSave}
				onDiscard={discard}
			/>
		</div>
	);
}
