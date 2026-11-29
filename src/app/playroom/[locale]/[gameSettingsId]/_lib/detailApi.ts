import {
  buildPlayroomTemplatesApiUrl,
  buildPlayroomTemplateDetailApiUrl,
  type PlayroomTemplateApiItem,
} from "@/app/playroom/playroomApi";
import { type PlayroomSiteLocale } from "@/app/playroom/playroomSiteLocale";

export async function fetchPlayroomTemplateDetail(
  locale: PlayroomSiteLocale,
  gameSettingsId: string,
) {
  const response = await fetch(
    buildPlayroomTemplateDetailApiUrl(locale, gameSettingsId).toString(),
    {
      next: { revalidate: 30 },
    },
  );

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Playroom detail API failed: ${response.status}`);
  }

  const data = (await response.json()) as {
    item?: PlayroomTemplateApiItem | null;
  };
  return data.item || null;
}

export async function fetchPlayroomTemplateSummary(
  locale: PlayroomSiteLocale,
  gameSettingsId: string,
  templateId: string,
) {
  const response = await fetch(buildPlayroomTemplatesApiUrl(locale).toString(), {
    next: { revalidate: 30 },
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as {
    items?: PlayroomTemplateApiItem[];
  };

  const items = Array.isArray(data.items) ? data.items : [];

  return (
    items.find((candidate) => candidate.game_settings_id === gameSettingsId) ||
    items.find(
      (candidate) => candidate.ssobig_tool_template_id === templateId,
    ) ||
    null
  );
}
