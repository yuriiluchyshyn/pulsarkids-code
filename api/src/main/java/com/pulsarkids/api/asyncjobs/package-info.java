/**
 * Every job the service runs by itself on a clock (Spring `@Scheduled`; no cron on the server). One class per job; a
 * job only calls a module's service and logs a failure, the work itself stays in its module. Jobs are not lazy: the
 * service creates beans on demand (`spring.main.lazy-initialization`), and a lazy bean's schedule would never start.
 * The first runs wait a few minutes, so the start-up never touches the database. ArchUnit keeps `@Scheduled` here only.
 */
package com.pulsarkids.api.asyncjobs;
