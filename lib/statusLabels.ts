export const taskStatusLabels: Record<string, string> = {
  published: "Odprto",
  assigned: "Čaka plačilo",
  paid: "Plačano",
  in_progress: "V izvajanju",
  completed: "Čaka potrditev stranke",
  confirmed: "Čaka oceno",
  reviewed: "Zaključeno",
  cancelled: "Preklicano",
};

export const providerStatusLabels: Record<string, string> = {
  pending: "V pregledu",
  approved: "Odobren",
  rejected: "Zavrnjen",
};

export const offerStatusLabels: Record<string, string> = {
  pending: "Poslana ponudba",
  accepted: "Sprejeta ponudbna",
  rejected: "Zavrnjena ponudba",
};

export function getTaskStatusLabel(status: string) {
  return taskStatusLabels[status] || status;
}

export function getProviderStatusLabel(status: string) {
  return providerStatusLabels[status] || status;
}

export function getOfferStatusLabel(status: string) {
  return offerStatusLabels[status] || status;
}