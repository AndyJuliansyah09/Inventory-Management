const fs = require('fs');
const file = 'src/app/(dashboard)/dashboard/page.tsx';
let content = fs.readFileSync(file, 'utf8');

// Add useLocale import
if (!content.includes('useLocale')) {
  content = content.replace(
    'import { getAnalyticsDashboardData } from "@/lib/actions/analytics.actions"',
    'import { getAnalyticsDashboardData } from "@/lib/actions/analytics.actions"\nimport { useLocale } from "@/context/LocaleContext"'
  );
}

// Add const { t } = useLocale() inside component
if (!content.includes('const { t } = useLocale()')) {
  content = content.replace(
    'const [data, setData] = useState<any>(null)',
    'const { t } = useLocale()\n  const [data, setData] = useState<any>(null)'
  );
}

// Replace statCards texts
content = content.replace(/title: "Total Products"/g, 'title: t("Total Products")');
content = content.replace(/title: "Total Categories"/g, 'title: t("Total Categories")');
content = content.replace(/title: "Total Suppliers"/g, 'title: t("Total Suppliers")');
content = content.replace(/title: "Inventory Value"/g, 'title: t("Inventory Value")');
content = content.replace(/title: "Incoming Stock"/g, 'title: t("Incoming Stock")');
content = content.replace(/title: "Outgoing Stock"/g, 'title: t("Outgoing Stock")');
content = content.replace(/title: "Low Stock Items"/g, 'title: t("Low Stock Items")');
content = content.replace(/title: "Top Selling"/g, 'title: t("Top Selling")');

// Replace headers
content = content.replace(
  '<h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>',
  '<h1 className="text-3xl font-bold tracking-tight">{t("Analytics")} {t("Dashboard")}</h1>'
);
content = content.replace(
  '<p className="text-muted-foreground">Business intelligence and inventory insights</p>',
  '<p className="text-muted-foreground">{t("Business Overview")}</p>'
);

// Replace Select filters
content = content.replace(/>Today</g, '>{t("Today")}<');
content = content.replace(/>Last 7 Days</g, '>{t("Last 7 Days")}<');
content = content.replace(/>Last 30 Days</g, '>{t("Last 30 Days")}<');
content = content.replace(/>This Month</g, '>{t("This Month")}<');
content = content.replace(/>This Year</g, '>{t("This Year")}<');
content = content.replace(/>Custom Range</g, '>{t("Custom")}<');
content = content.replace(/>Apply</g, '>{t("Apply")}<');

// Replace Chart Titles
content = content.replace(/<CardTitle>Stock Activity Trend<\/CardTitle>/g, '<CardTitle>{t("Transactions")}</CardTitle>');
content = content.replace(/<CardDescription>Incoming vs outgoing volume over time<\/CardDescription>/g, '<CardDescription>{t("Incoming Stock")} vs {t("Outgoing Stock")}</CardDescription>');
content = content.replace(/>No trend data available</g, '>{t("No data found")}<');

content = content.replace(/<CardTitle>Inventory Growth Trend<\/CardTitle>/g, '<CardTitle>{t("Inventory")} {t("Analytics")}</CardTitle>');
content = content.replace(/<CardDescription>Cumulative net stock movement<\/CardDescription>/g, '<CardDescription>{t("Stock")}</CardDescription>');
content = content.replace(/>No growth data available</g, '>{t("No data found")}<');

content = content.replace(/<CardTitle>Category Distribution<\/CardTitle>/g, '<CardTitle>{t("Category")}</CardTitle>');
content = content.replace(/<CardDescription>Products per category<\/CardDescription>/g, '<CardDescription>{t("Products")}</CardDescription>');
content = content.replace(/>No category data available</g, '>{t("No data found")}<');

content = content.replace(/name="Incoming"/g, 'name={t("Incoming Stock")}');
content = content.replace(/name="Outgoing"/g, 'name={t("Outgoing Stock")}');

fs.writeFileSync(file, content);
console.log("Updated dashboard page");
