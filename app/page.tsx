import ClientLayout from "./client-layout";
import HomeContent from "./components/HomeContent";

// This is a server component that wraps the client content
export default function HomePage() {
  return (
    <ClientLayout>
      <HomeContent />
    </ClientLayout>
  );
}
