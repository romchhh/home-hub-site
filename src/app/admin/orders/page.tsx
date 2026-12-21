import PageBreadcrumb from "@/components/admin/PageBreadCrumb";
import OrdersTable from "@/components/admin/OrdersTable";
import { listStoredOrders } from "@/lib/orderStore";

export const dynamic = "force-dynamic";

export default function AdminOrdersPage() {
  const orders = listStoredOrders();
  return (
    <div>
      <PageBreadcrumb pageTitle="Orders" />
      <OrdersTable initial={orders} />
    </div>
  );
}
