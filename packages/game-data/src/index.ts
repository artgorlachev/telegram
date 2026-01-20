export type ResourceId =
  | "food"
  | "wood"
  | "stone"
  | "clay"
  | "hides"
  | "metal"
  | "coal"
  | "energy"
  | "science"
  | "gold"
  | "population"
  | "influence";

export type EraId =
  | "stone"
  | "bronze"
  | "iron"
  | "medieval"
  | "industrial"
  | "modern"
  | "future";

export type BuildingId =
  | "hut"
  | "lumberCamp"
  | "quarry"
  | "clayPit"
  | "storage"
  | "workshop"
  | "farm"
  | "mine"
  | "forge"
  | "laboratory"
  | "market"
  | "powerPlant";

export type TechId =
  | "fire"
  | "stoneTools"
  | "bronzeWorking"
  | "ironSmelting"
  | "wheel"
  | "writing"
  | "steamPower"
  | "electricity"
  | "computing"
  | "ai";

export type WorkerRole = "gatherer" | "woodcutter" | "miner" | "scholar" | "merchant";

export type LocalizedText = { ru: string; en: string };

export type ResourceConfig = {
  id: ResourceId;
  name: LocalizedText;
  baseCapacity: number;
  visibleFromEra: EraId;
};

export type BuildingConfig = {
  id: BuildingId;
  name: LocalizedText;
  description: LocalizedText;
  era: EraId;
  cost: Partial<Record<ResourceId, number>>;
  produces: Partial<Record<ResourceId, number>>;
  storageBonus?: Partial<Record<ResourceId, number>>;
  populationBonus?: number;
};

export type TechConfig = {
  id: TechId;
  name: LocalizedText;
  description: LocalizedText;
  era: EraId;
  cost: Partial<Record<ResourceId, number>>;
  requires?: TechId[];
};

export type EraConfig = {
  id: EraId;
  name: LocalizedText;
  description: LocalizedText;
  bonus: number;
  requirements: {
    techId: TechId;
    resources: Partial<Record<ResourceId, number>>;
    population: number;
  };
};

export type WorkerConfig = {
  id: WorkerRole;
  name: LocalizedText;
  affects: ResourceId[];
  bonusPerWorker: number;
};

export const resources: ResourceConfig[] = [
  { id: "food", name: { ru: "Еда", en: "Food" }, baseCapacity: 200, visibleFromEra: "stone" },
  { id: "wood", name: { ru: "Дерево", en: "Wood" }, baseCapacity: 150, visibleFromEra: "stone" },
  { id: "stone", name: { ru: "Камень", en: "Stone" }, baseCapacity: 120, visibleFromEra: "stone" },
  { id: "clay", name: { ru: "Глина", en: "Clay" }, baseCapacity: 100, visibleFromEra: "bronze" },
  { id: "hides", name: { ru: "Шкуры", en: "Hides" }, baseCapacity: 80, visibleFromEra: "stone" },
  { id: "metal", name: { ru: "Металл", en: "Metal" }, baseCapacity: 80, visibleFromEra: "bronze" },
  { id: "coal", name: { ru: "Уголь", en: "Coal" }, baseCapacity: 60, visibleFromEra: "industrial" },
  { id: "energy", name: { ru: "Энергия", en: "Energy" }, baseCapacity: 60, visibleFromEra: "modern" },
  { id: "science", name: { ru: "Наука", en: "Science" }, baseCapacity: 120, visibleFromEra: "bronze" },
  { id: "gold", name: { ru: "Золото", en: "Gold" }, baseCapacity: 100, visibleFromEra: "iron" },
  { id: "population", name: { ru: "Население", en: "Population" }, baseCapacity: 20, visibleFromEra: "stone" },
  { id: "influence", name: { ru: "Влияние", en: "Influence" }, baseCapacity: 50, visibleFromEra: "medieval" }
];

export const buildings: BuildingConfig[] = [
  {
    id: "hut",
    name: { ru: "Хижина", en: "Hut" },
    description: { ru: "Дает место для жителей.", en: "Adds space for villagers." },
    era: "stone",
    cost: { wood: 20, food: 15, hides: 10 },
    produces: { population: 0.02 },
    populationBonus: 2
  },
  {
    id: "lumberCamp",
    name: { ru: "Лесопилка", en: "Lumber Camp" },
    description: { ru: "Добыча дерева.", en: "Produces wood." },
    era: "stone",
    cost: { wood: 15, stone: 10 },
    produces: { wood: 0.6 }
  },
  {
    id: "quarry",
    name: { ru: "Каменоломня", en: "Quarry" },
    description: { ru: "Добыча камня.", en: "Produces stone." },
    era: "stone",
    cost: { wood: 20, food: 10 },
    produces: { stone: 0.5 }
  },
  {
    id: "clayPit",
    name: { ru: "Глиняный карьер", en: "Clay Pit" },
    description: { ru: "Добыча глины.", en: "Produces clay." },
    era: "bronze",
    cost: { wood: 40, stone: 25 },
    produces: { clay: 0.45 }
  },
  {
    id: "storage",
    name: { ru: "Склад", en: "Storage" },
    description: { ru: "Увеличивает вместимость.", en: "Increases storage limits." },
    era: "stone",
    cost: { wood: 25, stone: 15 },
    produces: {},
    storageBonus: { food: 60, wood: 60, stone: 40, clay: 40, hides: 30, metal: 30, gold: 40, science: 40, coal: 40, energy: 40, influence: 40 }
  },
  {
    id: "workshop",
    name: { ru: "Мастерская", en: "Workshop" },
    description: { ru: "Улучшает обработку ресурсов.", en: "Improves production efficiency." },
    era: "bronze",
    cost: { wood: 50, clay: 40, stone: 30 },
    produces: { science: 0.2 }
  },
  {
    id: "farm",
    name: { ru: "Ферма", en: "Farm" },
    description: { ru: "Пассивная еда.", en: "Produces food." },
    era: "bronze",
    cost: { wood: 40, clay: 20 },
    produces: { food: 0.8 }
  },
  {
    id: "mine",
    name: { ru: "Шахта", en: "Mine" },
    description: { ru: "Добывает металл.", en: "Extracts metal." },
    era: "bronze",
    cost: { wood: 50, stone: 40, clay: 30 },
    produces: { metal: 0.35 }
  },
  {
    id: "forge",
    name: { ru: "Кузница", en: "Forge" },
    description: { ru: "Создает товары и золото.", en: "Creates goods and gold." },
    era: "iron",
    cost: { metal: 40, wood: 60, stone: 40 },
    produces: { gold: 0.35, science: 0.2 }
  },
  {
    id: "laboratory",
    name: { ru: "Лаборатория", en: "Laboratory" },
    description: { ru: "Ускоряет исследования.", en: "Boosts research." },
    era: "industrial",
    cost: { metal: 80, coal: 40, gold: 50 },
    produces: { science: 0.9 }
  },
  {
    id: "market",
    name: { ru: "Рынок", en: "Market" },
    description: { ru: "Повышает влияние.", en: "Improves influence." },
    era: "medieval",
    cost: { wood: 80, stone: 60, gold: 40 },
    produces: { influence: 0.4 }
  },
  {
    id: "powerPlant",
    name: { ru: "Электростанция", en: "Power Plant" },
    description: { ru: "Производит энергию.", en: "Generates energy." },
    era: "modern",
    cost: { metal: 120, coal: 80, gold: 60 },
    produces: { energy: 0.9 }
  }
];

export const techs: TechConfig[] = [
  {
    id: "fire",
    name: { ru: "Огонь", en: "Fire" },
    description: { ru: "Базовая безопасность и еда.", en: "Basic safety and food." },
    era: "stone",
    cost: { food: 30, wood: 20 },
    requires: []
  },
  {
    id: "stoneTools",
    name: { ru: "Каменные инструменты", en: "Stone Tools" },
    description: { ru: "Повышает добычу.", en: "Improves gathering." },
    era: "stone",
    cost: { stone: 40, wood: 30 },
    requires: ["fire"]
  },
  {
    id: "bronzeWorking",
    name: { ru: "Бронза", en: "Bronze Working" },
    description: { ru: "Открывает бронзовый век.", en: "Unlocks the Bronze Age." },
    era: "bronze",
    cost: { metal: 40, clay: 40, science: 25 },
    requires: ["stoneTools"]
  },
  {
    id: "ironSmelting",
    name: { ru: "Плавка железа", en: "Iron Smelting" },
    description: { ru: "Открывает железный век.", en: "Unlocks the Iron Age." },
    era: "iron",
    cost: { metal: 80, coal: 20, science: 40 },
    requires: ["bronzeWorking"]
  },
  {
    id: "wheel",
    name: { ru: "Колесо", en: "Wheel" },
    description: { ru: "Улучшает логистику.", en: "Improves logistics." },
    era: "bronze",
    cost: { wood: 60, science: 20 },
    requires: ["stoneTools"]
  },
  {
    id: "writing",
    name: { ru: "Письменность", en: "Writing" },
    description: { ru: "Открывает влияние.", en: "Unlocks influence." },
    era: "medieval",
    cost: { science: 80, gold: 40 },
    requires: ["ironSmelting"]
  },
  {
    id: "steamPower",
    name: { ru: "Паровые машины", en: "Steam Power" },
    description: { ru: "Открывает индустриальную эпоху.", en: "Unlocks the Industrial Age." },
    era: "industrial",
    cost: { coal: 60, metal: 80, science: 80 },
    requires: ["ironSmelting"]
  },
  {
    id: "electricity",
    name: { ru: "Электричество", en: "Electricity" },
    description: { ru: "Открывает современность.", en: "Unlocks the Modern Era." },
    era: "modern",
    cost: { coal: 80, science: 120, gold: 80 },
    requires: ["steamPower"]
  },
  {
    id: "computing",
    name: { ru: "Компьютеры", en: "Computing" },
    description: { ru: "Открывает будущее.", en: "Unlocks the Future." },
    era: "future",
    cost: { science: 200, energy: 120, gold: 120 },
    requires: ["electricity"]
  },
  {
    id: "ai",
    name: { ru: "ИИ", en: "AI" },
    description: { ru: "Ускоряет все отрасли.", en: "Boosts all production." },
    era: "future",
    cost: { science: 260, energy: 160, influence: 120 },
    requires: ["computing"]
  }
];

export const eras: EraConfig[] = [
  {
    id: "stone",
    name: { ru: "Каменный век", en: "Stone Age" },
    description: { ru: "Первые поселения.", en: "First settlements." },
    bonus: 1,
    requirements: {
      techId: "fire",
      resources: { food: 80, wood: 60, stone: 40 },
      population: 8
    }
  },
  {
    id: "bronze",
    name: { ru: "Бронзовый век", en: "Bronze Age" },
    description: { ru: "Металлургия и ремесла.", en: "Metallurgy and crafts." },
    bonus: 1.1,
    requirements: {
      techId: "bronzeWorking",
      resources: { metal: 40, clay: 50, science: 40 },
      population: 14
    }
  },
  {
    id: "iron",
    name: { ru: "Железный век", en: "Iron Age" },
    description: { ru: "Укрепление экономики.", en: "Strengthened economy." },
    bonus: 1.2,
    requirements: {
      techId: "ironSmelting",
      resources: { metal: 80, gold: 40, science: 60 },
      population: 20
    }
  },
  {
    id: "medieval",
    name: { ru: "Средневековье", en: "Medieval" },
    description: { ru: "Города и влияние.", en: "Cities and influence." },
    bonus: 1.3,
    requirements: {
      techId: "writing",
      resources: { gold: 80, influence: 40, science: 80 },
      population: 28
    }
  },
  {
    id: "industrial",
    name: { ru: "Индустриальная эпоха", en: "Industrial" },
    description: { ru: "Машины и фабрики.", en: "Machines and factories." },
    bonus: 1.45,
    requirements: {
      techId: "steamPower",
      resources: { coal: 80, metal: 120, science: 120 },
      population: 36
    }
  },
  {
    id: "modern",
    name: { ru: "Современность", en: "Modern" },
    description: { ru: "Электричество и автоматика.", en: "Electricity and automation." },
    bonus: 1.6,
    requirements: {
      techId: "electricity",
      resources: { energy: 80, science: 160, gold: 140 },
      population: 45
    }
  },
  {
    id: "future",
    name: { ru: "Будущее", en: "Future" },
    description: { ru: "Высокие технологии.", en: "High tech." },
    bonus: 1.8,
    requirements: {
      techId: "computing",
      resources: { energy: 140, science: 220, influence: 120 },
      population: 55
    }
  }
];

export const workers: WorkerConfig[] = [
  {
    id: "gatherer",
    name: { ru: "Собиратели", en: "Gatherers" },
    affects: ["food", "hides"],
    bonusPerWorker: 0.015
  },
  {
    id: "woodcutter",
    name: { ru: "Лесорубы", en: "Woodcutters" },
    affects: ["wood"],
    bonusPerWorker: 0.02
  },
  {
    id: "miner",
    name: { ru: "Шахтеры", en: "Miners" },
    affects: ["stone", "clay", "metal", "coal"],
    bonusPerWorker: 0.018
  },
  {
    id: "scholar",
    name: { ru: "Ученые", en: "Scholars" },
    affects: ["science"],
    bonusPerWorker: 0.025
  },
  {
    id: "merchant",
    name: { ru: "Купцы", en: "Merchants" },
    affects: ["gold", "influence"],
    bonusPerWorker: 0.02
  }
];

export const baseClickYield: Partial<Record<ResourceId, number>> = {
  food: 1.2,
  wood: 0.4
};

export const basePopulationGrowth = 0.005;

export const offlineProgressLimitSeconds = 8 * 60 * 60;
