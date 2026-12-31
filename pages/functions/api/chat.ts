type Context = {
  request: Request;
  env: { CHAT: { fetch(request: Request): Promise<Response> } };
};

export function onRequest({ request, env }: Context) {
  return env.CHAT.fetch(request);
}
