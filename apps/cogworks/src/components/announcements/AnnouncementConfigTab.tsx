import { ChannelPicker } from "@/components/discord/ChannelPicker";
import { RolePicker } from "@/components/discord/RolePicker";
import { ConfigSection } from "@/components/forms/ConfigSection";
import { SaveBar } from "@/components/forms/SaveBar";
import { SkeletonConfigTab } from "@/components/ui/LoadingSkeleton";
import { useAnnouncementConfig, useUpdateAnnouncementConfig } from "@/hooks/useAnnouncements";
import { useSavedForm } from "@/hooks/useSavedForm";
import { useCallback, useMemo } from "react";

interface AnnouncementConfigTabProps {
	guildId: string;
}

interface ConfigFormState {
	defaultRoleId: string | null;
	defaultChannelId: string | null;
}

const DEFAULT_STATE: ConfigFormState = {
	defaultRoleId: null,
	defaultChannelId: null,
};

export function AnnouncementConfigTab({ guildId }: AnnouncementConfigTabProps) {
	const { data: config, isLoading } = useAnnouncementConfig(guildId);
	const updateConfig = useUpdateAnnouncementConfig(guildId);

	const loaded = useMemo<ConfigFormState | null>(
		() =>
			config
				? {
						defaultRoleId: config.defaultRoleId,
						defaultChannelId: config.defaultChannelId,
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

	if (isLoading) return <SkeletonConfigTab sections={1} />;

	return (
		<div className="space-y-6">
			<ConfigSection
				title="Default Settings"
				description="Configure default values for announcements"
			>
				<RolePicker
					guildId={guildId}
					value={form.defaultRoleId}
					onChange={(value) =>
						setForm((prev) => ({
							...prev,
							defaultRoleId: Array.isArray(value) ? (value[0] ?? null) : value,
						}))
					}
					label="Minecraft Role"
					placeholder="Select role to ping for Minecraft announcements"
					clearable
					disabled={updateConfig.isPending}
				/>
				<ChannelPicker
					guildId={guildId}
					value={form.defaultChannelId}
					onChange={(defaultChannelId) => setForm((prev) => ({ ...prev, defaultChannelId }))}
					filter="text"
					label="Default Channel"
					placeholder="Select default announcement channel"
					clearable
					disabled={updateConfig.isPending}
				/>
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
