export function apiSettingsToForm(apiSettings = {}) {
  const general = apiSettings.general || {};
  const notifications = apiSettings.notifications || {};
  const runtime = apiSettings.runtime || {};
  const edgeNode = apiSettings.edgeNode || {};
  const appearance = apiSettings.appearance || {};
  const refresh = apiSettings.refresh || {};
  const stream = apiSettings.stream || {};
  const security = apiSettings.security || {};

  return {
    deviceName: general.deviceName || '',
    edgeNodeId: edgeNode.edgeNodeId || '',
    orgName: general.orgName || '',
    location: general.location || '',
    timezone: general.timezone || 'UTC',
    retentionPeriod: general.retentionPeriod ?? 30,
    telemetryEnabled: general.telemetryEnabled ?? true,
    autoSyncTime: general.autoSyncTime ?? true,

    emailEnabled: notifications.emailAlerts ?? true,
    emailAddress: notifications.emailAddress || '',
    slackEnabled: notifications.slackEnabled ?? false,
    slackWebhook: notifications.slackWebhook || '',
    telegramEnabled: notifications.telegramEnabled ?? false,
    telegramBotToken: notifications.telegramBotToken || '',
    telegramChatId: notifications.telegramChatId || '',
    criticalAlerts: notifications.criticalOnly === false,
    warningAlerts: notifications.warningAlerts ?? true,
    soundAlerts: notifications.pushAlerts ?? true,

    runtimeEngine: runtime.engine || 'TensorRT',
    gpuAllocation: runtime.gpuAllocation ?? 85,
    cpuThreads: runtime.cpuThreads ?? 16,
    ramLimit: runtime.ramLimitMb ?? 12288,
    batchSize: runtime.batchSize ?? 4,
    fpsCap: runtime.targetFps ?? 15,
    gpuAcceleration: runtime.gpuAcceleration ?? true,
    lowLatencyMode: stream.lowLatencyMode ?? true,

    sessionTimeoutMinutes: security.sessionTimeoutMinutes ?? 15,
    requireMfa: security.requireMfa ?? false,
    theme: appearance.theme || 'light',
    compactMode: appearance.compactMode ?? false,
    autoRestartPipeline: edgeNode.autoRestartPipeline ?? true,
    maxReconnectAttempts: edgeNode.maxReconnectAttempts ?? 5,
    alertsRefreshMs: refresh.alertsMs ?? 5000,
    monitoringRefreshMs: refresh.monitoringMs ?? 10000,
  };
}

export function formSettingsToApi(form = {}) {
  return {
    general: {
      deviceName: form.deviceName,
      timezone: form.timezone,
      location: form.location,
      retentionPeriod: form.retentionPeriod,
      telemetryEnabled: form.telemetryEnabled,
      autoSyncTime: form.autoSyncTime,
      orgName: form.orgName,
    },
    security: {
      sessionTimeoutMinutes: form.sessionTimeoutMinutes,
      requireMfa: form.requireMfa,
    },
    notifications: {
      emailAlerts: form.emailEnabled,
      emailAddress: form.emailAddress,
      pushAlerts: form.soundAlerts,
      criticalOnly: !form.criticalAlerts,
      warningAlerts: form.warningAlerts,
      slackEnabled: form.slackEnabled,
      slackWebhook: form.slackWebhook,
      telegramEnabled: form.telegramEnabled,
      telegramBotToken: form.telegramBotToken,
      telegramChatId: form.telegramChatId,
    },
    runtime: {
      engine: form.runtimeEngine,
      targetFps: form.fpsCap,
      gpuAllocation: form.gpuAllocation,
      cpuThreads: form.cpuThreads,
      ramLimitMb: form.ramLimit,
      batchSize: form.batchSize,
      gpuAcceleration: form.gpuAcceleration,
      inferenceIntervalMs: form.inferenceIntervalMs,
      detectionCooldownSec: form.detectionCooldownSec,
    },
    edgeNode: {
      autoRestartPipeline: form.autoRestartPipeline,
      maxReconnectAttempts: form.maxReconnectAttempts,
      edgeNodeId: form.edgeNodeId,
    },
    appearance: {
      theme: form.theme,
      compactMode: form.compactMode,
    },
    refresh: {
      alertsMs: form.alertsRefreshMs,
      monitoringMs: form.monitoringRefreshMs,
    },
    stream: {
      lowLatencyMode: form.lowLatencyMode,
    },
  };
}
