// Top-level routes. Before a mode is chosen, only the mode choice screen is shown.
import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { LandmarkBackdrop } from "./components/LandmarkBackdrop";
import { SETTINGS_PATH } from "./config/navigation";
import { FeatureGate } from "./features/communication/FeatureGate";
import AppLayout from "./features/layout/AppLayout";
import { useModeLanguage } from "./features/layout/useModeLanguage";
import HomePage from "./features/home/HomePage";
import ModeChoiceScreen from "./features/onboarding/ModeChoiceScreen";
import SettingsPage from "./features/settings/SettingsPage";
import WalletPage from "./features/wallet/WalletPage";
import { useSettingsStore } from "./store/settingsStore";
import { useThemeClass } from "./features/layout/useThemeClass";

// The map library is large, so screens with a map are downloaded only when they are opened.
const ExplorePage = lazy(() => import("./features/explore/ExplorePage"));
const SlideshowPage = lazy(() => import("./features/memories/SlideshowPage"));
const WishesPage = lazy(() => import("./features/plan/WishesPage"));
const ExchangePage = lazy(() => import("./features/exchange/ExchangePage"));
const DealsPage = lazy(() => import("./features/deals/DealsPage"));
const UsefulAppsPage = lazy(() => import("./features/apps/UsefulAppsPage"));
const ShareTipsPage = lazy(() => import("./features/tips/ShareTipsPage"));
const ReceiveTipsPage = lazy(() => import("./features/tips/ReceiveTipsPage"));
const HighlightsPage = lazy(
  () => import("./features/highlights/HighlightsPage"),
);
const SeasonsPage = lazy(() => import("./features/seasons/SeasonsPage"));
const PlanPage = lazy(() => import("./features/plan/PlanPage"));
const TripFormPage = lazy(() => import("./features/plan/TripFormPage"));
const PhrasebookPage = lazy(
  () => import("./features/communication/PhrasebookPage"),
);
const TaxiCardPage = lazy(
  () => import("./features/communication/TaxiCardPage"),
);
const EmergencyPage = lazy(
  () => import("./features/communication/EmergencyPage"),
);
const MemoriesPage = lazy(() => import("./features/memories/MemoriesPage"));
const PlaceBoardPage = lazy(() => import("./features/memories/PlaceBoardPage"));
const GuidePage = lazy(() => import("./features/guide/GuidePage"));
const ChecklistPage = lazy(() => import("./features/checklist/ChecklistPage"));
const ExpenseSyncPage = lazy(() => import("./features/wallet/ExpenseSyncPage"));
const ReceiveExpensesPage = lazy(
  () => import("./features/wallet/ReceiveExpensesPage"),
);
const PlacesPage = lazy(() => import("./features/places/PlacesPage"));
const AddPlacePage = lazy(() => import("./features/explore/AddPlacePage"));
const VisitedPage = lazy(() => import("./features/plan/VisitedPage"));
const ShareTripPage = lazy(() => import("./features/share/ShareTripPage"));
const ReceiveSharePage = lazy(
  () => import("./features/share/ReceiveSharePage"),
);

/** Wraps a lazily loaded screen; nothing is shown during the short download. */
const lazyPage = (page: ReactNode) => (
  <Suspense fallback={null}>{page}</Suspense>
);

export default function App() {
  const mode = useSettingsStore((s) => s.mode);
  useThemeClass();
  useModeLanguage(mode);

  // First launch: the mode screen draws its own backdrop (a map of Korea with photos).
  if (!mode) return <ModeChoiceScreen />;

  return (
    <>
      <LandmarkBackdrop />
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="plan" element={lazyPage(<PlanPage />)} />
          <Route
            path="plan/new"
            element={lazyPage(<TripFormPage key="create" mode="create" />)}
          />
          <Route
            path="plan/edit"
            element={lazyPage(<TripFormPage key="edit" mode="edit" />)}
          />
          <Route path="plan/wishes" element={lazyPage(<WishesPage />)} />
          <Route path="plan/checklist" element={lazyPage(<ChecklistPage />)} />
          <Route path="plan/visited" element={lazyPage(<VisitedPage />)} />
          <Route path="plan/share" element={lazyPage(<ShareTripPage />)} />
          <Route path="share" element={lazyPage(<ReceiveSharePage />)} />
          <Route path="explore" element={lazyPage(<ExplorePage />)} />
          <Route path="explore/places" element={lazyPage(<PlacesPage />)} />
          <Route path="explore/add" element={lazyPage(<AddPlacePage />)} />
          <Route path="explore/tips" element={lazyPage(<ShareTipsPage />)} />
          <Route path="tips" element={lazyPage(<ReceiveTipsPage />)} />
          <Route path="explore/famous" element={lazyPage(<HighlightsPage />)} />
          <Route path="explore/seasons" element={lazyPage(<SeasonsPage />)} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="wallet/sync" element={lazyPage(<ExpenseSyncPage />)} />
          <Route path="expenses" element={lazyPage(<ReceiveExpensesPage />)} />
          <Route
            path="phrases"
            element={
              <FeatureGate feature="phrasebook">
                {lazyPage(<PhrasebookPage />)}
              </FeatureGate>
            }
          />
          <Route
            path="taxi"
            element={
              <FeatureGate feature="taxiCard">
                {lazyPage(<TaxiCardPage />)}
              </FeatureGate>
            }
          />
          <Route
            path="emergency"
            element={
              <FeatureGate feature="emergency">
                {lazyPage(<EmergencyPage />)}
              </FeatureGate>
            }
          />
          <Route
            path="exchange"
            element={
              <FeatureGate feature="exchange">
                {lazyPage(<ExchangePage />)}
              </FeatureGate>
            }
          />
          <Route path="apps" element={lazyPage(<UsefulAppsPage />)} />
          <Route
            path="deals"
            element={
              <FeatureGate feature="deals">
                {lazyPage(<DealsPage />)}
              </FeatureGate>
            }
          />
          <Route
            path="guide"
            element={
              <FeatureGate feature="arrivalGuide">
                {lazyPage(<GuidePage />)}
              </FeatureGate>
            }
          />
          <Route path="memories" element={lazyPage(<MemoriesPage />)} />
          <Route
            path="memories/slideshow"
            element={lazyPage(<SlideshowPage />)}
          />
          <Route
            path="memories/place/:placeId"
            element={lazyPage(<PlaceBoardPage />)}
          />
        </Route>
        <Route path={SETTINGS_PATH} element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
