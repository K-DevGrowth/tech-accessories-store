import { config } from "dotenv";

config({ path: ".env.local" });

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("Hãy đặt ADMIN_EMAIL và ADMIN_PASSWORD trước khi seed.");
  }
  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD phải có ít nhất 8 ký tự.");
  }

  const [{ auth }, { db }, { user }, { eq }] = await Promise.all([
    import("../src/lib/auth/auth"),
    import("../src/db/db"),
    import("../src/db/schema/auth-schema"),
    import("drizzle-orm"),
  ]);

  try {
    const [existingUser] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, email))
      .limit(1);

    if (existingUser) {
      throw new Error(
        `Tài khoản ${email} đã tồn tại; không tự động đổi quyền hoặc mật khẩu.`,
      );
    }

    const result = await auth.api.signUpEmail({
      body: {
        email,
        password,
        name: process.env.ADMIN_NAME?.trim() || "TechGear Admin",
      },
    });

    const [adminUser] = await db
      .update(user)
      .set({ role: "admin" })
      .where(eq(user.id, result.user.id))
      .returning({ id: user.id });

    if (!adminUser) {
      throw new Error("Tạo tài khoản xong nhưng không thể cấp quyền admin.");
    }

    console.info(`Đã tạo tài khoản admin: ${email}`);
  } finally {
    await db.$client.end();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Seed admin thất bại.");
  process.exitCode = 1;
});
