// cms/app/config/server.ts

type EnvFn = ((key: string, defaultValue?: any) => any) & {
  bool: (key: string, defaultValue?: boolean) => boolean;
  int: (key: string, defaultValue?: number) => number;
  array: (key: string, defaultValue?: string[] | undefined) => string[];
};

type Ctx = { env: EnvFn };

const serverConfig = ({ env }: Ctx) => ({
  host: env("HOST", "0.0.0.0"),
  port: env.int("PORT", 1337),
  app: {
    keys: env.array("APP_KEYS"),
  },
});

export default serverConfig;
