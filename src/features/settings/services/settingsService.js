const SETTINGS_STORAGE_PREFIX = 'bichoaumigo.settings.';

export function createDefaultSettings() {
  return {
    notifications: {
      adoptionRequestsEmail: false,
      adoptionRequestsPush: false,
      interestedMessagesEmail: false,
      interestedMessagesPush: false,
      newPetsEmail: false,
      newPetsPush: false,
    },
    privacy: {
      showPhoneInAds: true,
      showApproximateLocation: true,
    },
    accessibility: {
      reduceMotion: false,
    },
  };
}

function readBooleanValues(defaultValues, savedValues) {
  return Object.fromEntries(
    Object.entries(defaultValues).map(([key, defaultValue]) => [
      key,
      typeof savedValues?.[key] === 'boolean' ? savedValues[key] : defaultValue,
    ]),
  );
}

export function loadSettings(userId) {
  if (!userId) throw new Error('É necessário estar conectado para carregar as configurações.');

  const savedSettings = window.localStorage.getItem(`${SETTINGS_STORAGE_PREFIX}${userId}`);
  if (!savedSettings) return createDefaultSettings();

  const parsedSettings = JSON.parse(savedSettings);
  const defaults = createDefaultSettings();

  return {
    notifications: readBooleanValues(defaults.notifications, parsedSettings?.notifications),
    privacy: readBooleanValues(defaults.privacy, parsedSettings?.privacy),
    accessibility: readBooleanValues(defaults.accessibility, parsedSettings?.accessibility),
  };
}

export function saveSettings(userId, settings) {
  if (!userId) throw new Error('É necessário estar conectado para salvar as configurações.');

  window.localStorage.setItem(`${SETTINGS_STORAGE_PREFIX}${userId}`, JSON.stringify(settings));
}
