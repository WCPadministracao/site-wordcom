import { permanentRedirect } from "next/navigation";

/* A página de política de cookies saiu do site (decisão do dono). A rota
   continua só para quem tiver o endereço antigo salvo ou vier de busca:
   cai na home em vez de um 404. */
export default function PoliticaDeCookies() {
  permanentRedirect("/");
}
