import { create } from 'zustand';

export interface ConfigField {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  options?: string[];
}

export interface AppMetadataConfig {
  version: number;
  entity: string;
  title: string;
  fields: ConfigField[];
}

export interface AppConfigRecord {
  id: string;
  userId: string;
  entity: string;
  title: string;
  config: AppMetadataConfig;
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface ConfigStoreState {
  configs: AppConfigRecord[];
  activeConfig: AppConfigRecord | null;
  previewConfig: AppMetadataConfig | null;
  setConfigs: (configs: AppConfigRecord[]) => void;
  setActiveConfig: (config: AppConfigRecord | null) => void;
  setPreviewConfig: (config: AppMetadataConfig | null) => void;
  addConfig: (config: AppConfigRecord) => void;
  removeConfig: (entity: string) => void;
}

export const useConfigStore = create<ConfigStoreState>((set) => ({
  configs: [],
  activeConfig: null,
  previewConfig: null,

  setConfigs: (configs) => set({ configs }),
  
  setActiveConfig: (activeConfig) => set({ activeConfig }),
  
  setPreviewConfig: (previewConfig) => set({ previewConfig }),

  addConfig: (config) =>
    set((state) => {
      const filtered = state.configs.filter((c) => c.entity !== config.entity);
      return {
        configs: [config, ...filtered],
      };
    }),

  removeConfig: (entity) =>
    set((state) => ({
      configs: state.configs.filter((c) => c.entity !== entity),
      activeConfig:
        state.activeConfig && state.activeConfig.entity === entity
          ? null
          : state.activeConfig,
      previewConfig:
        state.previewConfig && state.previewConfig.entity === entity
          ? null
          : state.previewConfig,
    })),
}));
