import { useAuth } from "@/hooks/useAuth";
import { SalonSetupWizard } from "@/components/SalonSetupWizard";
import { OwnerDashboard } from "@/pages/owner/dashboard";
import { useOnboarding } from "@/hooks/useOnboarding";

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { isOnboarded } = useOnboarding();

  // If user is not authenticated, show the landing page content
  if (!isAuthenticated) {
    return (
      <div className="text-center p-8">
        <h1 className="text-4xl font-bold mb-4">Welcome to Sanwar</h1>
        <p className="text-lg text-gray-600">Please log in to continue.</p>
      </div>
    );
  }

  // If user is authenticated, decide what to show based on their type and onboarding status
  if (user?.userType === "salon_owner") {
    if (!isOnboarded) {
      return <SalonSetupWizard />;
    }
    return <OwnerDashboard />;
  }

  return (
    <div className="text-center p-8">
      <h1 className="text-4xl font-bold mb-4">Welcome, {user?.firstName || 'Customer'}!</h1>
      <p className="text-lg text-gray-600">Find the best salons near you.</p>
    </div>
  );
}