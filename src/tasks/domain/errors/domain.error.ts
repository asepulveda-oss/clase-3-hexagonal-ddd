/**
 * ═══════════════════════════════════════════════════════════════════════════
 * 📁 CAPA: Domain (Errors)
 * 📄 ARCHIVO: domain.error.ts
 * 🎯 RESPONSABILIDAD: clase base de TODOS los errores de dominio.
 *
 * ⚠️ LO QUE NUNCA DEBE HACER:
 *   - Extender HttpException ni saber nada de HTTP (status codes, etc.).
 *   - Importar @nestjs/* ni infraestructura.
 *
 * 💡 POR QUÉ:
 *   - Tener una superclase común permite que el ExceptionFilter de la capa
 *     HTTP haga `@Catch(DomainError)` y atrape TODOS los errores de negocio
 *     de un solo golpe, sin listarlos uno por uno.
 *   - Los errores de dominio NO son HttpException: no saben de HTTP. Es el
 *     ADAPTADOR HTTP el que decide cómo traducirlos (400, 404, 409, etc.).
 *
 * (En la CLASE 2 los use cases lanzaban BadRequestException/NotFoundException
 * de Nest; ahora el dominio lanza errores propios y el borde los traduce.)
 * ═══════════════════════════════════════════════════════════════════════════
 */

export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
  }
}
