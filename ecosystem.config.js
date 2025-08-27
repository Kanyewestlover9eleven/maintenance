module.exports = {
  apps: [
    {
      name: "dcciweb",
      script: "npm",
      args: "start",
      cwd: "/var/www/dcciweb",
      env: {
        NODE_ENV: "production",
        STRAPI_URL: "https://strapi.dayakchambers.org",
        STRAPI_API_TOKEN: "717ce9c843e0af3b21f64f3ea32c4c03a6867f7fc3373a29d32d86fd0defdc803b218d113c043722afc081ac8db920ebc79b77f34a52e3939c614df443c7172df61bc97ebeae46d1499ab50f018cc0fb8c26d185a5d0f15d6700aca50c72498683b27f3cbba510dc09594592175e606b146b00b0c0681d1983ba2edfd8adffd6",
        NEXTAUTH_URL: "https://dayakchambers.org",      
        NEXT_PUBLIC_BASE_URL: "https://dayakchambers.org",
        N8N_WEBHOOK_URL: "https://n8n.dayakchambers.org/webhook/7239dd26-7180-4855-b15d-7e0fa7e6d9b6",
        N8N_SHARED_SECRET: "supersecret",
        ADMIN_EMAIL: "admin@dcci.org",
        ADMIN_PASSWORD: "123",
        JWT_SECRET: "your-very-secure-secret-key-change-this"
      },
      watch: false,                   // optional: disable auto-reload
      instances: 1,                    // number of instances
      autorestart: true,               // restart if crashes
      max_memory_restart: "300M"       // optional: restart if memory > 300MB
    }
  ]
};
