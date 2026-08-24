// tests/e2e/main-flow.spec.ts
//
// Flujo end-to-end principal: iniciar sesión, añadir un producto, buscarlo
// y editarlo. Requiere un usuario de prueba ya creado en Supabase Auth
// (o ejecutar contra un proyecto Supabase de staging con datos de prueba).
//
// Variables de entorno esperadas al ejecutar:
//   E2E_TEST_EMAIL, E2E_TEST_PASSWORD
//
// Ejecutar con: npm run test:e2e

import { test, expect } from "@playwright/test";

const TEST_EMAIL = process.env.E2E_TEST_EMAIL ?? "e2e@ahorra.plus.test";
const TEST_PASSWORD = process.env.E2E_TEST_PASSWORD ?? "contraseña-de-prueba-123";

test.describe("Flujo principal de Ahorra+", () => {
  test("iniciar sesión, añadir producto, buscarlo y editarlo", async ({ page }) => {
    // 1. Iniciar sesión
    await page.goto("/login");
    await page.getByLabel("Email").fill(TEST_EMAIL);
    await page.getByLabel("Contraseña").fill(TEST_PASSWORD);
    await page.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByText("Hola de nuevo")).toBeVisible();

    // 2. Añadir un producto nuevo
    const productName = `Producto E2E ${Date.now()}`;
    await page.getByRole("link", { name: "Añadir producto" }).first().click();
    await expect(page).toHaveURL(/\/productos\/nuevo/);

    await page.getByLabel("Nombre del producto *").fill(productName);
    await page.getByLabel("Categoría *").selectOption({ label: "Tecnología" });
    await page.getByLabel("Precio pagado (€) *").fill("45");
    await page.getByLabel("Precio habitual (€) *").fill("70");
    await page.getByLabel("Fecha de compra *").fill("2026-06-01");

    // La vista previa debe reflejar el cálculo antes de enviar el formulario.
    await expect(page.getByText("35,71")).toBeVisible();

    await page.getByRole("button", { name: "Guardar producto" }).click();
    await expect(page).toHaveURL(/\/productos\/[^/]+$/);
    await expect(page.getByRole("heading", { name: productName })).toBeVisible();

    // 3. Buscarlo desde el buscador
    await page.getByRole("link", { name: "Buscar" }).click();
    await page.getByPlaceholder("Busca por nombre, marca, modelo o tienda…").fill(productName);
    await expect(page.getByText(productName)).toBeVisible();

    // 4. Editarlo
    await page.getByText(productName).first().click();
    await page.getByRole("button", { name: "Editar" }).click();
    await expect(page).toHaveURL(/\/editar$/);

    const updatedName = `${productName} (editado)`;
    await page.getByLabel("Nombre del producto *").fill(updatedName);
    await page.getByRole("button", { name: "Guardar cambios" }).click();

    await expect(page).toHaveURL(/\/productos\/[^/]+$/);
    await expect(page.getByRole("heading", { name: updatedName })).toBeVisible();
  });
});
