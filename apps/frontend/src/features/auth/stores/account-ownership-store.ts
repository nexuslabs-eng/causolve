import { create } from "zustand";

interface AccountOwnershipState {
  deleteDialogOpen: boolean;
  administratorDialogOpen: boolean;

  openDeleteDialog: () => void;
  closeDeleteDialog: () => void;
  openAdministratorDialog: () => void;
  closeAdministratorDialog: () => void;
}

export const useAccountOwnershipStore = create<AccountOwnershipState>((set) => ({
  deleteDialogOpen: false,
  administratorDialogOpen: false,

  openDeleteDialog: () => set({ deleteDialogOpen: true, administratorDialogOpen: false }),

  closeDeleteDialog: () => set({ deleteDialogOpen: false }),

  openAdministratorDialog: () => set({ deleteDialogOpen: false, administratorDialogOpen: true }),

  closeAdministratorDialog: () => set({ administratorDialogOpen: false }),
}));
