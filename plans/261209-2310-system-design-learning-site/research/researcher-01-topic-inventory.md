# Researcher 01: System Design Topic Inventory

Date: 2026-12-09 (Asia/Bangkok). Scope: building blocks, distributed fundamentals at "what and why" depth, and case studies. Operations, observability, and deployment are out of scope.

## Outcome

- The inventory has **99 topics in 9 teaching stages** plus **18 case studies** and one capstone. **66 topics are core** and 33 are advanced.
- Every topic below comes from at least two sources, either the web sources or the user's ebook list. The topic names agree well across sources. Sources disagree mainly on **depth**: the interview guides are thin on distributed theory, and DDIA has almost no product case studies.
- Ids, tiers, and stage ids follow the content model in `phase-02-content-model-authoring-guide.md`: kebab-case ids, `core | advanced`, and stage ids like `s04-load-balancing`. The `load-balancer` and `horizontal-scaling` ids match the pilot in phase 06.
- Every prerequisite points to the same stage or an earlier one, so the graph is acyclic in stage order. Some core topics list an advanced prerequisite. The site should mark those as "recommended" rather than hard-blocking.

### Changes to the proposed stage order (backed by the sources)

1. **REST API basics moved to S1.** Even a single server exposes an API, and Hello Interview lists API Design as its 2nd core concept. S8 keeps the service-to-service and API-hardening topics.
2. **Consistent hashing moved to S4**, right after load-balancing algorithms. Alex Xu Vol 1 teaches it early (ch. 5), and both the distributed cache (S5) and sharding (S6) depend on it.
3. **Idempotency moved to S7.** At-least-once delivery, retries (S9), webhooks (S8), and payments all depend on it, so it has to come before them.
4. **S6 splits into two blocks.** S6a covers replication and partitioning. S6b covers specialized indexes and stores: search, geo, time-series, probabilistic, and OLAP. Alex Xu Vol 2 and Hello Interview's key technologies spend a lot of time on S6b, and treating it separately keeps S6a teachable.
5. The other stages stay as proposed. The order matches the "scale from zero to millions" narrative (Alex Xu ch. 1, primer `scaling_aws`), so it supports a "growing system" story.

### Format for each topic

`id` **Title** (tier; prereqs). A one-line summary, then *Deeper* (sub-topic titles for the go-deeper layer) and *Refs* (1 to 3 URLs).

---

## S1 `s01-fundamentals`: Single server and fundamentals
Symptom: "We have one box and an idea. What actually happens when a user clicks?"

- `client-server` **Client-server model** (core; none). Clients send requests over a network to servers that own the data and logic. Every later stage builds on this model.
  - Deeper: request/response lifecycle; thin vs thick clients; n-tier architecture; peer-to-peer contrast
  - Refs: https://en.wikipedia.org/wiki/Client%E2%80%93server_model, https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users
- `network-protocols` **IP, TCP and UDP** (core; client-server). Packets get addressed and routed. TCP gives a reliable, ordered stream at a latency cost, and UDP trades those guarantees for speed.
  - Deeper: TCP/IP layer model; TCP handshake and slow start; head-of-line blocking; ports and NAT
  - Refs: https://github.com/donnemartin/system-design-primer#communication, https://hpbn.co/building-blocks-of-tcp/
- `dns` **DNS** (core; network-protocols). A cached, hierarchical lookup that turns names into addresses. It is also a cheap way to steer traffic.
  - Deeper: recursive resolver vs authoritative server; TTLs and caching; record types (A, AAAA, CNAME, NS); GeoDNS and latency-based routing
  - Refs: https://github.com/donnemartin/system-design-primer#domain-name-system, https://www.cloudflare.com/learning/dns/what-is-dns/
- `http-https` **HTTP and HTTPS** (core; network-protocols, dns). The request/response contract (methods, status codes, headers) plus TLS, which encrypts and authenticates the connection.
  - Deeper: safe and idempotent methods; keep-alive connections; TLS handshake and certificates; cookies
  - Refs: https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview, https://www.cloudflare.com/learning/ssl/what-is-https/
- `http-versions` **HTTP/1.1 vs HTTP/2 vs HTTP/3** (advanced; http-https). HTTP/2 multiplexes many streams over one TCP connection. HTTP/3 moves to QUIC over UDP to escape TCP head-of-line blocking.
  - Deeper: multiplexing; header compression; QUIC connection migration; 0-RTT resumption
  - Refs: https://hpbn.co/http2/, https://www.cloudflare.com/learning/performance/what-is-http3/, https://www.rfc-editor.org/rfc/rfc9114
- `rest-api-basics` **REST API basics** (core; http-https). Resource-oriented endpoints that use HTTP verbs and status codes. This is the default interface between clients and servers.
  - Deeper: resource naming; choosing status codes; statelessness constraint; OpenAPI contracts
  - Refs: https://github.com/donnemartin/system-design-primer#representational-state-transfer-rest, https://www.hellointerview.com/learn/system-design/core-concepts/api-design
- `requirements-framing` **Functional vs non-functional requirements** (core; none). Scope what the system must do and what qualities it needs (scale, latency, availability, consistency) before you draw any boxes.
  - Deeper: read/write ratio; availability and latency targets; stating trade-offs explicitly; a step-by-step design framework
  - Refs: https://bytebytego.com/courses/system-design-interview/a-framework-for-system-design-interviews, https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery
- `latency-numbers` **Latency numbers to know** (core; none). Rough costs of memory, SSD, disk, in-datacenter and cross-continent round trips. These numbers anchor every design decision.
  - Deeper: powers of two; memory vs SSD vs HDD; same-datacenter vs cross-region RTT; why sequential I/O beats random I/O
  - Refs: https://github.com/donnemartin/system-design-primer#latency-numbers-every-programmer-should-know, https://gist.github.com/jboner/2841832
- `back-of-envelope` **Back-of-the-envelope estimation** (core; latency-numbers, requirements-framing). Rough math for QPS, storage, and bandwidth that tells you whether a design is even in the right ballpark.
  - Deeper: converting daily active users to QPS; peak vs average load; multi-year storage growth; sanity-checking against known limits
  - Refs: https://bytebytego.com/courses/system-design-interview/back-of-the-envelope-estimation, https://github.com/donnemartin/system-design-primer#powers-of-two-table
- `latency-throughput` **Latency, throughput and tail percentiles** (core; latency-numbers). How fast one request is, how many requests you can serve, and why p99 matters more than the average. Also separates performance problems from scalability problems.
  - Deeper: p50/p95/p99; Little's Law; utilization and queueing delay; tail latency at scale
  - Refs: https://github.com/donnemartin/system-design-primer#latency-vs-throughput, https://github.com/donnemartin/system-design-primer#performance-vs-scalability, https://research.google/pubs/the-tail-at-scale/
- `availability-reliability` **Availability, reliability and single points of failure** (core; client-server). Availability measured in "nines", what a single point of failure (SPOF) is, and how redundancy removes it.
  - Deeper: downtime per nines; availability of components in series vs parallel; MTBF and MTTR; faults vs failures
  - Refs: https://github.com/donnemartin/system-design-primer#availability-in-numbers, https://algomaster.io/learn/system-design/availability

## S2 `s02-database-basics`: Database basics
Symptom: "The data must survive restarts and concurrent users."

- `relational-databases` **Relational databases and SQL** (core; client-server). Tables, keys, joins, and a declarative query language. This is the sensible default store.
  - Deeper: primary and foreign keys; joins; normal forms; query planner
  - Refs: https://github.com/donnemartin/system-design-primer#relational-database-management-system-rdbms, https://www.postgresql.org/docs/current/tutorial.html
- `data-modeling` **Data modeling** (core; relational-databases). Turn entities and access patterns into a schema, and decide where to normalize and where to duplicate.
  - Deeper: one-to-many vs many-to-many; document vs relational modeling; access-pattern-first design; single-table design
  - Refs: https://www.hellointerview.com/learn/system-design/core-concepts/data-modeling, https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html
- `acid-transactions` **ACID transactions** (core; relational-databases). Guarantees that a group of writes all apply or none do, isolated from other writers and durable after commit.
  - Deeper: write-ahead log and durability; atomic commit; BASE as the contrast; savepoints
  - Refs: https://www.postgresql.org/docs/current/tutorial-transactions.html, https://en.wikipedia.org/wiki/ACID
- `concurrency-control` **Isolation levels and locking** (core; acid-transactions). How concurrent writers avoid lost updates, such as two withdrawals overspending one balance. Covers isolation levels, pessimistic row locks, and optimistic version checks.
  - Deeper: anomalies (dirty read, lost update, write skew); SELECT ... FOR UPDATE; optimistic locking with a version column; MVCC; atomic conditional updates
  - Refs: https://www.postgresql.org/docs/current/transaction-iso.html, https://www.postgresql.org/docs/current/explicit-locking.html, https://www.hellointerview.com/learn/system-design/patterns/dealing-with-contention
- `nosql-data-models` **NoSQL data models and SQL vs NoSQL** (core; data-modeling). Key-value, document, wide-column, and graph stores. Each fits a different access pattern, and each gives up some relational features.
  - Deeper: key-value stores; document stores; wide-column stores; graph databases; SQL vs NoSQL decision factors
  - Refs: https://github.com/donnemartin/system-design-primer#nosql, https://github.com/donnemartin/system-design-primer#sql-or-nosql
- `database-indexes` **Database indexes** (core; relational-databases). Extra data structures that turn full scans into fast lookups. Each index costs write time and storage.
  - Deeper: B-tree index; composite index column order; covering indexes; index cost on high-ingest tables; partial indexes
  - Refs: https://use-the-index-luke.com/, https://www.postgresql.org/docs/current/indexes.html
- `query-optimization-n-plus-one` **Query optimization and the N+1 problem** (core; database-indexes). Find slow queries, read the query plan, and replace one-query-per-row loops with batched fetches.
  - Deeper: eager loading and batch fetching; reading EXPLAIN plans; slow-query analysis; SQL tuning checklist
  - Refs: https://github.com/donnemartin/system-design-primer#sql-tuning, https://www.postgresql.org/docs/current/using-explain.html, https://guides.rubyonrails.org/active_record_querying.html#eager-loading-associations
- `connection-pooling` **Connection pooling** (core; relational-databases). Reuse a small set of database connections instead of opening one per request, and size the pool to what the database can handle.
  - Deeper: pool sizing; external poolers and their modes; connection storms during scale-out; serverless connection limits
  - Refs: https://www.pgbouncer.org/, https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing
- `storage-engines` **Storage engines: B-tree vs LSM-tree** (advanced; database-indexes). Update-in-place pages vs append-and-compact logs. The choice trades read speed against write speed.
  - Deeper: memtables and SSTables; compaction; write-ahead log; row vs column layout
  - Refs: https://www.cs.umb.edu/~poneil/lsmtree.pdf, https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf
- `encoding-and-schemas` **Encoding formats and schema compatibility** (advanced; rest-api-basics). JSON vs binary formats such as Protobuf and Avro, and how to change a schema without breaking older readers or writers.
  - Deeper: backward vs forward compatibility; Protobuf field numbers; Avro reader/writer schemas; schema registry
  - Refs: https://protobuf.dev/overview/, https://avro.apache.org/docs/
- `zero-downtime-migrations` **Zero-downtime schema and data migrations** (advanced; data-modeling, acid-transactions). Change a live schema or move data in small, reversible steps while traffic keeps flowing.
  - Deeper: expand-migrate-contract; throttled backfills; dual writes and dual reads; online schema-change tools
  - Refs: https://stripe.com/blog/online-migrations, https://github.com/github/gh-ost
- `object-storage` **Object (blob) storage** (core; client-server). Cheap, durable storage for files and media, addressed by key. Large bytes stay out of the database and away from app servers.
  - Deeper: presigned upload/download URLs; multipart upload; storage classes and lifecycle rules; metadata in the DB, bytes in the blob store
  - Refs: https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html, https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html, https://www.hellointerview.com/learn/system-design/patterns/large-blobs

## S3 `s03-app-tier`: Scaling the application tier
Symptom: "One app server is at 100% CPU, and when it dies we are down."

- `horizontal-scaling` **Vertical vs horizontal scaling** (core; availability-reliability, back-of-envelope). Buy a bigger machine, or add more machines. Only adding machines scales without limit and removes the single box as a SPOF.
  - Deeper: limits of scaling up; scaling out and statelessness; autoscaling signals; cost curves
  - Refs: https://github.com/donnemartin/system-design-primer#horizontal-scaling, https://bytebytego.com/courses/system-design-interview/scale-from-zero-to-millions-of-users
- `stateless-services` **Stateless services and session state** (core; horizontal-scaling). Keep user and session state out of app servers so any instance can handle any request.
  - Deeper: sticky sessions and their cost; shared session store; token-based sessions; twelve-factor processes
  - Refs: https://12factor.net/processes, https://algomaster.io/learn/system-design/vertical-vs-horizontal-scaling
- `monolith-vs-microservices` **Monolith vs microservices** (core; stateless-services). One deployable unit vs many independently owned services. Splitting helps teams move independently and adds network complexity.
  - Deeper: modular monolith; bounded contexts as service boundaries; database per service; the distributed-monolith anti-pattern
  - Refs: https://martinfowler.com/articles/microservices.html, https://microservices.io/patterns/monolithic.html, https://github.com/donnemartin/system-design-primer#microservices
- `serverless` **Serverless functions** (advanced; stateless-services). Event-triggered functions that the platform scales to zero and back. You trade control and cold-start latency for less to operate.
  - Deeper: cold starts; event triggers; concurrency limits; pay-per-invocation cost model
  - Refs: https://docs.aws.amazon.com/lambda/latest/dg/welcome.html
- `multi-tenancy` **Multi-tenant isolation** (advanced; monolith-vs-microservices, data-modeling). Serve many customers on shared infrastructure without leaking data or letting one tenant starve the others.
  - Deeper: silo vs pool vs bridge models; row-level security; per-tenant quotas; shuffle sharding; cell-based architecture
  - Refs: https://docs.aws.amazon.com/wellarchitected/latest/saas-lens/tenant-isolation.html, https://www.postgresql.org/docs/current/ddl-rowsecurity.html, https://aws.amazon.com/builders-library/workload-isolation-using-shuffle-sharding/
- `strangler-fig` **Strangler fig migration** (advanced; monolith-vs-microservices). Replace a legacy system piece by piece, routing one slice of traffic at a time to the new code.
  - Deeper: routing facade; anti-corruption layer; shadow traffic and parallel runs; branch by abstraction
  - Refs: https://martinfowler.com/bliki/StranglerFigApplication.html, https://learn.microsoft.com/en-us/azure/architecture/patterns/strangler-fig

## S4 `s04-load-balancing`: Load balancing and proxies
Symptom: "We have several app servers. How do users reach a healthy one?"

- `load-balancer` **Load balancer** (core; horizontal-scaling, http-https). Spreads requests across healthy instances. Layer 4 balancers route connections, and layer 7 balancers route individual HTTP requests.
  - Deeper: L4 vs L7; TLS termination; redundant LB pairs; global vs regional balancing
  - Refs: https://github.com/donnemartin/system-design-primer#load-balancer, https://www.cloudflare.com/learning/performance/what-is-load-balancing/
- `load-balancing-algorithms` **Load-balancing algorithms** (core; load-balancer). Round robin, least connections, weighted, and hash-based selection, with the trade-offs between fairness and affinity.
  - Deeper: least outstanding requests; power of two random choices; hash-based affinity; slow start for new instances
  - Refs: https://nginx.org/en/docs/http/load_balancing.html, https://blog.algomaster.io/p/load-balancing-algorithms-explained-with-code
- `consistent-hashing` **Consistent hashing** (core; load-balancing-algorithms). Place keys and nodes on a ring so adding or removing a node moves only a small share of the keys.
  - Deeper: virtual nodes; rendezvous hashing; jump consistent hash; bounded-load variants
  - Refs: https://bytebytego.com/courses/system-design-interview/design-consistent-hashing, https://www.hellointerview.com/learn/system-design/core-concepts/consistent-hashing, https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf
- `reverse-proxy` **Reverse proxy** (core; http-https). A server in front of your app that hides the backends and handles TLS, compression, static files, and buffering.
  - Deeper: load balancer vs reverse proxy; TLS termination; static file serving; request buffering against slow clients
  - Refs: https://github.com/donnemartin/system-design-primer#reverse-proxy-web-server, https://www.cloudflare.com/learning/cdn/glossary/reverse-proxy/
- `api-gateway-bff` **API gateway and backend-for-frontend** (core; reverse-proxy, monolith-vs-microservices). One entry point that handles routing, auth, and rate limits for many services. A backend-for-frontend (BFF) tailors responses to each client type.
  - Deeper: routing and aggregation; offloading auth and TLS; one BFF per client type; keeping the gateway thin
  - Refs: https://microservices.io/patterns/apigateway.html, https://learn.microsoft.com/en-us/azure/architecture/patterns/backends-for-frontends, https://www.hellointerview.com/learn/system-design/deep-dives/api-gateway
- `failover-redundancy` **Failover, health checks and redundancy** (core; load-balancer, availability-reliability). Detect unhealthy instances and shift traffic to standby or peer capacity (active-passive vs active-active).
  - Deeper: liveness vs readiness checks; active-passive vs active-active; split brain; virtual or floating IPs
  - Refs: https://github.com/donnemartin/system-design-primer#fail-over, https://learn.microsoft.com/en-us/azure/architecture/patterns/health-endpoint-monitoring

## S5 `s05-caching-cdn`: Caching and CDN
Symptom: "The database is drowning in the same reads, and far-away users see slow pages."

- `caching-basics` **Caching fundamentals** (core; latency-numbers). Keep hot data in faster storage. Covers the cache layers (client, CDN, web, app, DB) and why hit ratio decides the payoff.
  - Deeper: cache layers; hit ratio and working set; what not to cache; choosing TTLs
  - Refs: https://github.com/donnemartin/system-design-primer#cache, https://aws.amazon.com/caching/, https://www.hellointerview.com/learn/system-design/core-concepts/caching
- `cache-write-strategies` **Cache read/write strategies** (core; caching-basics). The patterns that decide who fills and updates the cache, and when.
  - Deeper: cache-aside; read-through; write-through; write-behind; refresh-ahead
  - Refs: https://github.com/donnemartin/system-design-primer#when-to-update-the-cache, https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside
- `cache-eviction` **Cache eviction policies** (core; caching-basics). Which entry to drop when memory fills, and how expiry interacts with eviction.
  - Deeper: LRU; LFU; TTL expiry; eviction policies in Redis
  - Refs: https://redis.io/docs/latest/develop/reference/eviction/, https://en.wikipedia.org/wiki/Cache_replacement_policies
- `cache-invalidation` **Cache invalidation and cache-DB consistency** (core; cache-write-strategies). Keep the cache from serving stale data after writes, and avoid the races when two systems are updated separately.
  - Deeper: delete vs update on write; race conditions between DB and cache writes; leases; invalidation driven by change data capture; TTL as a safety net
  - Refs: https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf, https://aws.amazon.com/builders-library/caching-challenges-and-strategies/
- `cache-stampede-hot-keys` **Cache stampede and hot keys** (advanced; cache-invalidation). When a popular key expires, many requests hit the database at once. Separately, a single very hot key can overload one cache node.
  - Deeper: request coalescing (single-flight); probabilistic early refresh; locks and leases; jittered TTLs; replicating hot keys
  - Refs: https://en.wikipedia.org/wiki/Cache_stampede, https://aws.amazon.com/builders-library/caching-challenges-and-strategies/
- `distributed-cache` **Distributed cache** (advanced; caching-basics, consistent-hashing). A cache cluster (Redis, Memcached) partitioned and replicated across nodes.
  - Deeper: hash slots; replicas and failover; Redis vs Memcached; client-side vs proxy sharding
  - Refs: https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/, https://www.hellointerview.com/learn/system-design/deep-dives/redis
- `http-caching` **HTTP caching** (core; http-https, caching-basics). Response headers that tell browsers and shared caches what to store, for how long, and how to revalidate it.
  - Deeper: Cache-Control directives; ETags and conditional requests; Vary; stale-while-revalidate
  - Refs: https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching, https://www.rfc-editor.org/rfc/rfc9111
- `cdn` **Content delivery network** (core; http-caching, dns). Edge caches close to users serve static (and some dynamic) content, which cuts latency and offloads the origin.
  - Deeper: push vs pull CDNs; origin shield; anycast routing; edge compute
  - Refs: https://github.com/donnemartin/system-design-primer#content-delivery-network, https://www.cloudflare.com/learning/cdn/what-is-a-cdn/
- `cdn-invalidation` **CDN invalidation and asset versioning** (advanced; cdn). Get new content to users quickly by fingerprinting asset URLs or purging edge copies.
  - Deeper: fingerprinted URLs; purge by path vs by tag; TTL tuning; stale-content windows
  - Refs: https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Invalidation.html, https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching

## S6 `s06-scaling-data`: Scaling data
Symptom: "One database can no longer hold the data or absorb the writes."

### S6a: Replication and partitioning

- `replication` **Leader-follower replication** (core; relational-databases, failover-redundancy). Copy data to replicas for read scale and redundancy. Synchronous vs asynchronous replication sets the trade-off between safety and speed.
  - Deeper: sync vs async; read replicas; failover and promotion; physical vs logical replication
  - Refs: https://github.com/donnemartin/system-design-primer#master-slave-replication, https://www.postgresql.org/docs/current/high-availability.html
- `multi-leader-leaderless` **Multi-leader and leaderless replication** (advanced; replication). Accept writes on several nodes for availability or locality, at the cost of resolving conflicting writes.
  - Deeper: write conflicts; last-write-wins; Dynamo-style leaderless replication; conflict resolution strategies
  - Refs: https://github.com/donnemartin/system-design-primer#master-master-replication, https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf
- `replication-lag-read-your-writes` **Replication lag and read-your-writes** (core; replication). Asynchronous replicas fall behind the leader. Session guarantees such as read-your-writes keep users from seeing their own changes vanish.
  - Deeper: read-your-writes; monotonic reads; reading from the leader after a write; tracking log positions per session
  - Refs: https://jepsen.io/consistency/models/read-your-writes, https://www.allthingsdistributed.com/2008/12/eventually_consistent.html
- `sharding` **Partitioning and sharding** (core; replication, data-modeling). Split data across nodes by key so that storage and writes scale out.
  - Deeper: range vs hash partitioning; federation (split by function); rebalancing; cross-shard queries and joins; directory-based sharding
  - Refs: https://github.com/donnemartin/system-design-primer#sharding, https://www.hellointerview.com/learn/system-design/core-concepts/sharding, https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding
- `shard-keys-hot-partitions` **Shard key choice and hot partitions** (core; sharding). Pick a key that spreads load evenly, and handle skewed keys such as celebrity accounts.
  - Deeper: cardinality and access skew; key salting and write sharding; adaptive capacity; time-based key pitfalls
  - Refs: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-partition-key-design.html, https://www.hellointerview.com/learn/system-design/patterns/scaling-writes
- `denormalization-materialized-views` **Denormalization and materialized views** (core; data-modeling, sharding). Duplicate or precompute data so hot reads avoid joins. The price is extra write work and some staleness.
  - Deeper: denormalization trade-offs; materialized views; precomputed counters; fan-out on write vs on read
  - Refs: https://github.com/donnemartin/system-design-primer#denormalization, https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view, https://www.hellointerview.com/learn/system-design/patterns/scaling-reads
- `cqrs` **CQRS** (advanced; denormalization-materialized-views). Separate the write model from one or more read models, each shaped for its own workload.
  - Deeper: read-model projections; eventual consistency of views; rebuilding projections; when CQRS is overkill
  - Refs: https://martinfowler.com/bliki/CQRS.html, https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs
- `secondary-indexes-at-scale` **Secondary indexes on partitioned data** (advanced; sharding, database-indexes). Index non-key fields when the data is spread across shards: local indexes need scatter-gather queries, and global indexes make writes more complex.
  - Deeper: local vs global secondary indexes; scatter-gather reads; index-table pattern; asynchronous index maintenance
  - Refs: https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/SecondaryIndexes.html, https://learn.microsoft.com/en-us/azure/architecture/patterns/index-table
- `unique-id-generation` **Unique ID generation** (core; sharding). Create unique, roughly time-ordered IDs without one database counter becoming the bottleneck.
  - Deeper: UUIDv4 vs UUIDv7; Snowflake-style IDs; ticket servers; sortable IDs and index locality
  - Refs: https://bytebytego.com/courses/system-design-interview/design-a-unique-id-generator-in-distributed-systems, https://github.com/twitter-archive/snowflake, https://www.rfc-editor.org/rfc/rfc9562

### S6b: Specialized indexes and stores

- `full-text-search` **Full-text search and inverted indexes** (core; database-indexes). Map each word to the documents that contain it, usually in a separate search cluster fed from the primary database.
  - Deeper: tokenization and analyzers; relevance scoring (TF-IDF, BM25); syncing the DB to the search index; prefix tries for typeahead
  - Refs: https://www.hellointerview.com/learn/system-design/deep-dives/elasticsearch, https://en.wikipedia.org/wiki/Inverted_index, https://www.postgresql.org/docs/current/textsearch.html
- `geospatial-indexing` **Geospatial indexing** (advanced; database-indexes). Answer "what is near me" queries by bucketing 2-D space into indexable cells.
  - Deeper: geohash; quadtree; S2 and H3 cells; R-trees and spatial SQL
  - Refs: https://bytebytego.com/courses/system-design-interview/proximity-service, http://s2geometry.io/, https://h3geo.org/
- `time-series-high-ingest` **Time-series and high-ingest storage** (advanced; storage-engines, sharding). Store append-heavy, time-stamped data using time partitioning, batched writes, rollups, and retention rules.
  - Deeper: time-based partitioning; batched inserts; downsampling and rollups; retention and TTL
  - Refs: https://www.postgresql.org/docs/current/ddl-partitioning.html, https://www.vldb.org/pvldb/vol8/p1816-teller.pdf
- `probabilistic-structures` **Probabilistic data structures** (advanced; caching-basics). Bloom filters, HyperLogLog, and count-min sketch give approximate answers in a tiny fraction of the memory.
  - Deeper: Bloom filter false positives; HyperLogLog cardinality; count-min sketch and approximate top-K; cuckoo filters
  - Refs: https://redis.io/docs/latest/develop/data-types/probabilistic/bloom-filter/, https://redis.io/docs/latest/develop/data-types/probabilistic/hyperloglogs/, https://en.wikipedia.org/wiki/Bloom_filter
- `oltp-vs-olap` **OLTP vs OLAP and data warehouses** (advanced; storage-engines). Separate transactional workloads from analytical ones, and see why columnar storage suits scans over billions of rows.
  - Deeper: column-oriented storage; star schemas; ETL vs ELT; data lakes and lakehouses
  - Refs: https://en.wikipedia.org/wiki/Online_analytical_processing, https://parquet.apache.org/docs/overview/

## S7 `s07-async`: Asynchronous processing, queues and streams
Symptom: "Requests time out because we do slow work inline, and traffic spikes break things."

- `sync-vs-async` **Synchronous vs asynchronous communication** (core; rest-api-basics). Whether the caller waits for the work, or hands it off and returns at once. Handing off decouples services in time and absorbs spikes.
  - Deeper: request-response vs fire-and-forget; temporal coupling; async request-reply (202 Accepted plus a status URL); push vs pull
  - Refs: https://github.com/donnemartin/system-design-primer#asynchronism, https://learn.microsoft.com/en-us/azure/architecture/patterns/async-request-reply
- `message-queues` **Message queues** (core; sync-vs-async). A durable buffer that delivers each message to one consumer out of a pool of workers.
  - Deeper: competing consumers; acknowledgements and visibility timeouts; dead-letter queues; priority queues
  - Refs: https://github.com/donnemartin/system-design-primer#message-queues, https://learn.microsoft.com/en-us/azure/architecture/patterns/competing-consumers, https://www.rabbitmq.com/tutorials
- `pub-sub` **Publish-subscribe** (core; message-queues). Publishers emit to a topic, and every subscriber gets its own copy. This is the basic fan-out primitive.
  - Deeper: topics and subscriptions; fan-out; push vs pull subscriptions; message filtering
  - Refs: https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber, https://cloud.google.com/pubsub/docs/overview
- `event-streaming-log` **Event streaming and the distributed log** (core; pub-sub). A partitioned, append-only, replayable log (Kafka) that many consumer groups read at their own pace.
  - Deeper: partitions and consumer groups; offsets and replay; retention and log compaction; log vs queue
  - Refs: https://kafka.apache.org/documentation/#design, https://kafka.apache.org/intro, https://www.hellointerview.com/learn/system-design/deep-dives/kafka
- `background-jobs` **Background workers and async job tracking** (core; message-queues). Move slow work off the request path into workers, and give clients a way to check job status.
  - Deeper: task queues; job status records and polling; delayed and scheduled jobs; poison messages
  - Refs: https://github.com/donnemartin/system-design-primer#task-queues, https://www.hellointerview.com/learn/system-design/patterns/long-running-tasks
- `idempotency` **Idempotency and idempotency keys** (core; http-https, acid-transactions). Make a repeated request or message produce the same result as the first one. This is what makes retries safe, for example for payments.
  - Deeper: client-supplied idempotency keys; dedup tables; naturally idempotent writes (PUT, upsert); idempotent consumers
  - Refs: https://stripe.com/blog/idempotency, https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/, https://medium.com/airbnb-engineering/avoiding-double-payments-in-a-distributed-payments-system-2981f6b070bb
- `delivery-semantics` **Delivery guarantees: at-most, at-least, exactly once** (core; message-queues, idempotency). What a broker can promise when things fail, and why "effectively once" in practice means at-least-once delivery plus idempotent consumers.
  - Deeper: duplicates under at-least-once; when to commit offsets; transactional exactly-once in streams; dedup windows
  - Refs: https://kafka.apache.org/documentation/#semantics, https://www.confluent.io/blog/exactly-once-semantics-are-possible-heres-how-apache-kafka-does-it/
- `message-ordering` **Event ordering in queues and streams** (advanced; event-streaming-log). Order is usually guaranteed only per partition or per key. Global ordering is expensive, and retries can reorder messages.
  - Deeper: ordering by partition key; FIFO queues and message groups; sequence numbers; handling out-of-order events
  - Refs: https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues.html, https://kafka.apache.org/documentation/#design
- `backpressure` **Backpressure and load leveling** (core; message-queues). Bounded buffers and explicit "slow down" signals keep a fast producer from overwhelming a slow consumer.
  - Deeper: bounded queues; queue-based load leveling; pull-based flow control; managing queue backlogs
  - Refs: https://github.com/donnemartin/system-design-primer#back-pressure, https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling, https://aws.amazon.com/builders-library/avoiding-insurmountable-queue-backlogs/
- `batch-processing` **Batch processing and MapReduce** (core; object-storage). Process large, bounded datasets offline in parallel stages over a distributed file system.
  - Deeper: the MapReduce model; distributed file systems (GFS, HDFS); Spark-style DAG execution; data locality
  - Refs: https://research.google.com/archive/mapreduce-osdi04.pdf, https://static.googleusercontent.com/media/research.google.com/en//archive/gfs-sosp2003.pdf
- `stream-processing` **Stream processing** (advanced; event-streaming-log, batch-processing). Compute continuously over unbounded event streams using windows, event time, and durable state.
  - Deeper: tumbling, sliding and session windows; event time vs processing time and watermarks; stateful operators and checkpoints; lambda vs kappa architecture
  - Refs: https://www.oreilly.com/radar/the-world-beyond-batch-streaming-101/, https://nightlies.apache.org/flink/flink-docs-stable/
- `change-data-capture` **Change data capture** (advanced; event-streaming-log, replication). Turn the database's own change log into an event stream that keeps caches, search indexes, and other services in sync.
  - Deeper: log-based vs polling-based CDC; initial snapshot plus stream; feeding search and cache; schema changes in CDC streams
  - Refs: https://debezium.io/documentation/reference/stable/architecture.html, https://algomaster.io/learn/system-design/change-data-capture-cdc
- `transactional-outbox` **Transactional outbox** (advanced; acid-transactions, message-queues). Save the event in the same database transaction as the data, then publish it later. This avoids lost or phantom messages from dual writes.
  - Deeper: the dual-write problem; polling publisher vs log tailing; inbox pattern on the consumer side; ordering outbox events
  - Refs: https://microservices.io/patterns/data/transactional-outbox.html, https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html
- `event-driven-architecture` **Event-driven architecture** (core; pub-sub). Services react to published events instead of calling each other directly. Coupling drops, but end-to-end flow becomes harder to see.
  - Deeper: events vs commands; event notification vs event-carried state; choreography vs orchestration; event schema versioning
  - Refs: https://martinfowler.com/articles/201701-event-driven.html, https://www.confluent.io/learn/event-driven-architecture/
- `event-sourcing` **Event sourcing** (advanced; event-driven-architecture, event-streaming-log). Store the sequence of changes as the source of truth, and derive current state by replaying them.
  - Deeper: event store; snapshots; projections (with CQRS); evolving event schemas
  - Refs: https://martinfowler.com/eaaDev/EventSourcing.html, https://microservices.io/patterns/data/event-sourcing.html, https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing
- `workflow-orchestration` **Workflow orchestration and job scheduling** (advanced; background-jobs). Durable engines run multi-step, long-lived processes and scheduled jobs that survive crashes.
  - Deeper: durable execution; distributed cron and job schedulers; timers and human-in-the-loop steps; orchestration vs choreography
  - Refs: https://docs.temporal.io/, https://www.hellointerview.com/learn/system-design/patterns/multi-step-processes, https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html

## S8 `s08-apis-communication`: Service communication and APIs
Symptom: "Many services and many client types now talk to each other. The contracts must be safe and stable."

- `rpc-grpc` **RPC and gRPC** (core; rest-api-basics, encoding-and-schemas). Call remote procedures through typed contracts. gRPC uses Protobuf over HTTP/2 and suits internal service calls.
  - Deeper: REST vs RPC trade-offs; streaming RPCs; propagating deadlines and cancellation; Thrift and other IDLs
  - Refs: https://github.com/donnemartin/system-design-primer#remote-procedure-call-rpc, https://grpc.io/docs/what-is-grpc/introduction/
- `graphql` **GraphQL** (advanced; rest-api-basics). Clients ask for exactly the fields they need from one typed schema. This shifts complexity to the server.
  - Deeper: schemas and resolvers; over-fetching vs under-fetching; N+1 in resolvers (DataLoader); caching and persisted queries
  - Refs: https://graphql.org/learn/
- `pagination` **Pagination: offset vs cursor** (core; database-indexes, rest-api-basics). Offset pages get slower and drift when rows are inserted. Keyset (cursor) pages stay fast and stable.
  - Deeper: cost of OFFSET; keyset/seek method; opaque cursors; consistency while data changes
  - Refs: https://use-the-index-luke.com/no-offset, https://slack.engineering/evolving-api-pagination-at-slack/
- `api-versioning` **API versioning and evolution** (core; rest-api-basics, encoding-and-schemas). Change an API without breaking existing clients.
  - Deeper: URL vs header versioning; additive, non-breaking changes; deprecation windows; date-based versions
  - Refs: https://stripe.com/blog/api-versioning, https://google.aip.dev/185
- `rate-limiting` **Rate limiting** (core; api-gateway-bff, distributed-cache). Cap how fast each client can call you, to protect capacity and share it fairly. Includes the burst problem at window boundaries.
  - Deeper: token bucket; leaky bucket; fixed vs sliding window (boundary bursts); shared counters in Redis; 429 and Retry-After
  - Refs: https://bytebytego.com/courses/system-design-interview/design-a-rate-limiter, https://stripe.com/blog/rate-limiters, https://www.hellointerview.com/learn/system-design/problem-breakdowns/distributed-rate-limiter
- `webhooks` **Webhooks** (core; http-https, idempotency). Server-to-server HTTP callbacks on events. Senders sign and retry, and receivers verify and deduplicate.
  - Deeper: HMAC signature verification; retries with backoff; idempotent receivers; ordering and replay
  - Refs: https://www.standardwebhooks.com/, https://docs.stripe.com/webhooks
- `realtime-communication` **Real-time updates: polling, SSE, WebSockets** (core; http-https). Ways for a server to push updates to a client, and what holding many open connections costs.
  - Deeper: short vs long polling; server-sent events; WebSockets; stateful connection servers fed by pub/sub; WebRTC for peer media
  - Refs: https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API, https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events, https://www.hellointerview.com/learn/system-design/patterns/realtime-updates
- `authn-authz` **Authentication and authorization** (core; http-https). Prove who the caller is, then decide what they may do, using sessions, tokens, OAuth 2.0/OIDC, and role-based access.
  - Deeper: session cookies vs bearer tokens; OAuth 2.0 and OpenID Connect; JWT trade-offs (revocation); RBAC vs ABAC; API keys
  - Refs: https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html, https://oauth.net/2/, https://www.rfc-editor.org/rfc/rfc7519
- `service-discovery` **Service discovery** (advanced; load-balancer, monolith-vs-microservices). How a service finds healthy instances of another service: a registry, DNS, or a sidecar proxy.
  - Deeper: client-side vs server-side discovery; service registries; DNS-based discovery; service mesh sidecars
  - Refs: https://github.com/donnemartin/system-design-primer#service-discovery, https://microservices.io/patterns/client-side-discovery.html

## S9 `s09-distributed`: Distributed systems fundamentals (what and why)
Symptom: "Some parts of the system can fail or lag while others keep running. What can we still guarantee?"

- `distributed-fallacies` **Fallacies of distributed computing and partial failure** (core; network-protocols). The network is unreliable and slow. Some nodes fail while others keep running, and you often cannot tell which.
  - Deeper: the eight fallacies; partial failure; unbounded delays; gray failure
  - Refs: https://en.wikipedia.org/wiki/Fallacies_of_distributed_computing, https://aws.amazon.com/builders-library/challenges-with-distributed-systems/
- `cap-pacelc` **CAP and PACELC** (core; distributed-fallacies, replication). During a network partition you must choose consistency or availability. Even without a partition, you trade latency against consistency.
  - Deeper: CP vs AP systems; PACELC; common CAP misreadings; tunable consistency
  - Refs: https://github.com/donnemartin/system-design-primer#cap-theorem, https://www.cs.umd.edu/~abadi/papers/abadi-pacelc.pdf, https://www.hellointerview.com/learn/system-design/core-concepts/cap-theorem
- `consistency-models` **Consistency models** (core; cap-pacelc, replication-lag-read-your-writes). The range of guarantees from linearizable through causal to eventual, and what each one lets an application assume.
  - Deeper: linearizability; serializability vs linearizability; causal consistency; eventual consistency and convergence
  - Refs: https://github.com/donnemartin/system-design-primer#consistency-patterns, https://jepsen.io/consistency, https://www.allthingsdistributed.com/2008/12/eventually_consistent.html
- `timeouts-retries-backoff` **Timeouts, retries, backoff and jitter** (core; distributed-fallacies, idempotency). Bound how long you wait, and retry safely without causing retry storms.
  - Deeper: deadlines and timeout budgets; exponential backoff with jitter; retry budgets; hedged requests
  - Refs: https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/, https://learn.microsoft.com/en-us/azure/architecture/patterns/retry
- `circuit-breaker-bulkhead` **Circuit breaker and bulkhead** (core; timeouts-retries-backoff). Stop calling a failing dependency for a while, and isolate resource pools so one failure cannot sink everything.
  - Deeper: breaker states (closed, open, half-open); bulkhead partitions; fallbacks; cascading failures
  - Refs: https://martinfowler.com/bliki/CircuitBreaker.html, https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker, https://learn.microsoft.com/en-us/azure/architecture/patterns/bulkhead
- `load-shedding-degradation` **Load shedding and graceful degradation** (advanced; backpressure, circuit-breaker-bulkhead). When demand exceeds capacity, reject or simplify work on purpose so the core function survives.
  - Deeper: priority-based shedding; admission control; degraded responses; constant-work designs
  - Refs: https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/, https://aws.amazon.com/builders-library/avoiding-fallback-in-distributed-systems/
- `time-and-ordering` **Clocks, time and ordering** (advanced; distributed-fallacies). Physical clocks drift, so systems order events with logical clocks, vector clocks, or bounded-uncertainty time.
  - Deeper: clock skew and NTP; Lamport clocks; vector clocks; hybrid logical clocks; TrueTime
  - Refs: https://lamport.azurewebsites.net/pubs/time-clocks.pdf, https://en.wikipedia.org/wiki/Vector_clock
- `quorums-anti-entropy` **Quorums and anti-entropy** (advanced; multi-leader-leaderless, consistent-hashing). In leaderless stores, overlapping read and write sets give consistency, and background repair makes replicas converge.
  - Deeper: R + W > N; sloppy quorums and hinted handoff; read repair; Merkle-tree anti-entropy
  - Refs: https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf, https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html
- `consensus-leader-election` **Consensus and leader election** (core; distributed-fallacies, replication). How a group of nodes agrees on one value or one leader despite crashes. Raft and Paxos at a "what it buys you" level.
  - Deeper: Raft leader election and log replication; Paxos; terms/epochs and split brain; replicated state machines
  - Refs: https://raft.github.io/, https://raft.github.io/raft.pdf, https://aws.amazon.com/builders-library/leader-election-in-distributed-systems/
- `coordination-services` **Coordination services** (advanced; consensus-leader-election). ZooKeeper, etcd, and Chubby offer consensus-backed configuration, membership, and locks, so applications do not have to implement consensus themselves.
  - Deeper: ZooKeeper znodes and watches; etcd leases; Chubby lock service; configuration and membership
  - Refs: https://www.usenix.org/legacy/event/usenix10/tech/full_papers/Hunt.pdf, https://static.googleusercontent.com/media/research.google.com/en//archive/chubby-osdi06.pdf, https://etcd.io/docs/
- `distributed-locks` **Distributed locks and fencing** (core; concurrency-control, consensus-leader-election). Mutual exclusion across machines. Covers why leases expire, why fencing tokens are needed, and when a database constraint is the better tool.
  - Deeper: lease-based locks; fencing tokens; the Redlock debate; avoiding locks with conditional writes or queues
  - Refs: https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html, https://redis.io/docs/latest/develop/use/patterns/distributed-locks/
- `distributed-transactions-2pc` **Distributed transactions and two-phase commit** (advanced; acid-transactions, consensus-leader-election). Atomic commit across several nodes, why a failed coordinator blocks everyone, and why teams avoid 2PC across services.
  - Deeper: two-phase commit; coordinator failure and blocking; XA transactions; globally consistent transactions (Spanner)
  - Refs: https://en.wikipedia.org/wiki/Two-phase_commit_protocol, https://static.googleusercontent.com/media/research.google.com/en//archive/spanner-osdi2012.pdf
- `saga` **Saga pattern** (core; acid-transactions, event-driven-architecture). A chain of local transactions, each with a compensating step. This replaces one big distributed transaction.
  - Deeper: choreography vs orchestration; compensating transactions; pending states and semantic locks; pairing with the outbox
  - Refs: https://microservices.io/patterns/data/saga.html, https://learn.microsoft.com/en-us/azure/architecture/patterns/saga, https://www.cs.cornell.edu/andru/cs711/2002fa/reading/sagas.pdf
- `failure-detection-gossip` **Failure detection, heartbeats and gossip** (advanced; distributed-fallacies). Nodes decide who is alive using heartbeats and suspicion levels, and spread membership by gossip.
  - Deeper: heartbeats and timeouts; phi accrual detector; SWIM and gossip membership; membership changes
  - Refs: https://www.cs.cornell.edu/projects/Quicksilver/public_pdfs/SWIM.pdf, https://en.wikipedia.org/wiki/Gossip_protocol
- `crdts-collaborative-editing` **CRDTs, OT and offline sync** (advanced; multi-leader-leaderless, time-and-ordering). Merge concurrent edits from many users or offline devices without a central lock.
  - Deeper: operational transformation; state-based vs operation-based CRDTs; local-first and offline sync; conflict UX
  - Refs: https://crdt.tech/, https://www.inkandswitch.com/local-first/, https://neil.fraser.name/writing/sync/
- `multi-region` **Multi-region architecture and cross-region latency** (advanced; replication, cap-pacelc, cdn). Serve users worldwide by choosing active-passive or active-active regions, weighing latency, conflicts, and data residency.
  - Deeper: geo-routing (GeoDNS, anycast); active-active conflict handling; RPO and RTO; data residency; cell-based architecture
  - Refs: https://docs.aws.amazon.com/prescriptive-guidance/latest/aws-multi-region-fundamentals/introduction.html, http://highscalability.com/blog/2009/8/24/how-google-serves-data-from-multiple-datacenters.html

---

## S10 `s10-case-studies`: Case studies

Each case study exercises the topic ids listed. "Sources" shows which references treat it as a full problem, which shows how much consensus exists. Abbreviations: P = system-design-primer, BBG = Alex Xu / ByteByteGo (Vol 1 or 2), HI = Hello Interview, AM = AlgoMaster list, GK = Grokking site.

| # | id | Case study | Exercises (topic ids) | Sources |
|---|----|------------|-----------------------|---------|
| 0 | `scale-to-millions` | Capstone: scale a web app from 1 to millions of users | horizontal-scaling, load-balancer, replication, caching-basics, cdn, stateless-services, sharding, message-queues | P (scaling_aws), BBG v1 ch1 |
| 1 | `url-shortener` | URL shortener / Pastebin | back-of-envelope, unique-id-generation, nosql-data-models, caching-basics, cache-eviction, http-https, sharding, rate-limiting | P, BBG v1, HI, GK, AM |
| 2 | `rate-limiter` | Distributed rate limiter | rate-limiting, distributed-cache, api-gateway-bff, consistent-hashing, multi-region | BBG v1, HI, GK, AM |
| 3 | `key-value-store` | Dynamo-style key-value store | consistent-hashing, multi-leader-leaderless, quorums-anti-entropy, time-and-ordering, failure-detection-gossip, storage-engines, cap-pacelc | BBG v1, P (query cache), AM, Dynamo paper |
| 4 | `web-crawler` | Web crawler | message-queues, background-jobs, probabilistic-structures, dns, rate-limiting, object-storage, sharding | P, BBG v1, HI, GK, AM |
| 5 | `notification-system` | Notification service | message-queues, background-jobs, timeouts-retries-backoff, idempotency, delivery-semantics, rate-limiting, webhooks | BBG v1, HI, GK, AM |
| 6 | `news-feed` | News feed / Twitter timeline | denormalization-materialized-views, shard-keys-hot-partitions, caching-basics, pagination, message-queues, object-storage, cdn | P, BBG v1, HI, AM |
| 7 | `chat-system` | Chat (WhatsApp/Slack) with presence | realtime-communication, message-ordering, delivery-semantics, unique-id-generation, pub-sub, nosql-data-models, failure-detection-gossip | BBG v1, HI, AM |
| 8 | `search-autocomplete` | Search autocomplete and post search | full-text-search, caching-basics, batch-processing, probabilistic-structures, sharding | BBG v1, HI |
| 9 | `video-streaming` | Video platform (YouTube/Netflix) | object-storage, cdn, background-jobs, workflow-orchestration, back-of-envelope, http-versions | BBG v1, HI, AM |
| 10 | `file-sync` | File sync (Dropbox/Google Drive) | object-storage, concurrency-control, crdts-collaborative-editing, idempotency, realtime-communication, encoding-and-schemas | BBG v1, HI, AM, P (extra list) |
| 11 | `proximity-service` | Proximity / nearby friends (Yelp) | geospatial-indexing, caching-basics, replication, realtime-communication, pub-sub | BBG v2, HI, AM |
| 12 | `ride-hailing` | Ride hailing / local delivery (Uber) | geospatial-indexing, time-series-high-ingest, realtime-communication, distributed-locks, sharding, consistency-models | HI, AM |
| 13 | `ticket-booking` | Ticketing / hotel reservation / flash sale | concurrency-control, distributed-locks, idempotency, cache-stampede-hot-keys, backpressure, acid-transactions | HI, BBG v2, AM |
| 14 | `payment-system` | Payment system and digital wallet | idempotency, acid-transactions, saga, transactional-outbox, distributed-transactions-2pc, event-sourcing, webhooks, delivery-semantics | BBG v2, HI, AM, Airbnb and Stripe blogs |
| 15 | `ad-click-aggregation` | Ad click aggregation / top-K | stream-processing, batch-processing, delivery-semantics, probabilistic-structures, time-series-high-ingest, oltp-vs-olap | BBG v2, HI, P (top-k) |
| 16 | `message-queue` | Distributed message queue (Kafka-like) | event-streaming-log, replication, consensus-leader-election, message-ordering, delivery-semantics, storage-engines | BBG v2, AM, Kafka paper |
| 17 | `collaborative-editor` | Collaborative editor (Google Docs) | crdts-collaborative-editing, realtime-communication, time-and-ordering, event-sourcing, consistency-models | HI, AM, P (extra list) |
| 18 | `object-store` | S3-like object storage | object-storage, replication, consistent-hashing, failure-detection-gossip, sharding, storage-engines | BBG v2, AM, GFS paper |

Reference URLs for the case studies:
- P: https://github.com/donnemartin/system-design-primer#solutions (pastebin, twitter, web_crawler, query_cache, scaling_aws under `/solutions/system_design/`)
- BBG chapters: https://bytebytego.com/courses/system-design-interview/design-a-url-shortener (and sibling slugs such as `design-a-url-shortener`, `design-a-chat-system`, `proximity-service`, `payment-system`)
- HI breakdowns: https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly (and sibling slugs such as `bitly`, `ticketmaster`, `uber`, `google-docs`)
- Airbnb double payments: https://medium.com/airbnb-engineering/avoiding-double-payments-in-a-distributed-payments-system-2981f6b070bb

Left out deliberately: metrics monitoring and alerting (BBG v2, HI) and code deployment systems (AM), because they are ops/observability. Also left out: stock exchange, Google Maps, and leaderboard. These are good candidates if the list grows past 18. Stock exchange adds little new beyond ticket-booking and message-queue, and leaderboard mostly repeats Redis sorted sets.

## Classic papers (anchor reading for S6, S7 and S9)

| Paper | Anchors topics | URL |
|-------|----------------|-----|
| Dynamo: Amazon's Highly Available Key-value Store (2007) | consistent-hashing, quorums-anti-entropy, multi-leader-leaderless | https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf |
| Bigtable: A Distributed Storage System for Structured Data (2006) | nosql-data-models, storage-engines | https://static.googleusercontent.com/media/research.google.com/en//archive/bigtable-osdi06.pdf |
| The Google File System (2003) | batch-processing, object-storage | https://static.googleusercontent.com/media/research.google.com/en//archive/gfs-sosp2003.pdf |
| MapReduce: Simplified Data Processing on Large Clusters (2004) | batch-processing | https://research.google.com/archive/mapreduce-osdi04.pdf |
| In Search of an Understandable Consensus Algorithm, Raft (2014) | consensus-leader-election | https://raft.github.io/raft.pdf |
| Spanner: Google's Globally-Distributed Database (2012) | time-and-ordering, distributed-transactions-2pc, multi-region | https://static.googleusercontent.com/media/research.google.com/en//archive/spanner-osdi2012.pdf |
| Kafka: a Distributed Messaging System for Log Processing (2011) | event-streaming-log | https://notes.stephenholiday.com/Kafka.pdf |
| Paxos Made Simple (2001) | consensus-leader-election | https://lamport.azurewebsites.net/pubs/paxos-simple.pdf |
| Time, Clocks, and the Ordering of Events (1978) | time-and-ordering | https://lamport.azurewebsites.net/pubs/time-clocks.pdf |
| ZooKeeper: Wait-free coordination (2010) | coordination-services | https://www.usenix.org/legacy/event/usenix10/tech/full_papers/Hunt.pdf |
| The Chubby lock service (2006) | coordination-services, distributed-locks | https://static.googleusercontent.com/media/research.google.com/en//archive/chubby-osdi06.pdf |
| Scaling Memcache at Facebook (2013) | cache-invalidation, cache-stampede-hot-keys | https://www.usenix.org/system/files/conference/nsdi13/nsdi13-final170_update.pdf |
| The Log-Structured Merge-Tree (1996) | storage-engines | https://www.cs.umb.edu/~poneil/lsmtree.pdf |

Note: no official Kafka paper PDF is hosted by LinkedIn or the authors. The `notes.stephenholiday.com` copy is the one cited by both awesome lists. If the site wants a stable link, pair it with the Kafka design docs.

## Source coverage and gaps

| Source (credibility) | Strongest on | Weak or missing |
|----------------------|--------------|-----------------|
| system-design-primer (free, very widely used, maintained) | S1, S4, S5, the basics of S6 and S7, CAP and consistency patterns; 8 solved problems; long list of papers and architectures | Idempotency, pagination, outbox/saga, stream processing, geospatial, CRDTs; partly dated (2017-era links) |
| Alex Xu Vol 1 + Vol 2 (ByteByteGo; 28 chapters, verified on the course sidebar) | Case studies: 1 ch. on scale, 1 on estimation, 1 framework chapter, then 25 system designs; consistent hashing, IDs, rate limiter as building blocks | Theory (consensus, consistency models) is only implicit; no topic-first index |
| DDIA, 2nd ed. 2026 (14 ch.: trade-offs, nonfunctional reqs, data models, storage, encoding, replication, sharding, transactions, trouble with distributed systems, consistency and consensus, batch, stream, streaming philosophy, ethics) | The deepest coverage of S2, S6, S7 and S9: storage engines, encoding, isolation, clocks, consensus, CDC, event sourcing | No product case studies; no CDN, load balancers, APIs, or rate limiting |
| Hello Interview (core concepts 9, key tech 10, patterns 7, 32 breakdowns) | Practical patterns: contention, scaling reads and writes, large blobs, long-running tasks, real-time updates, multi-step processes; modern problem set | Many pages paywalled; little on distributed theory beyond CAP |
| ashishps1/awesome-system-design-resources (AlgoMaster) | Broad concept checklist (networking, API, DB, caching, async, microservices, trade-offs); 45 problems; 10 classic papers | Mostly links to one author's blog; quality varies |
| madd86/awesome-system-design | Tool categories (stream processing, brokers, DFS, Hadoop ecosystem) and university courses (MIT 6.824, UCSC CSE138) | Few concept pages; stale; no topic taxonomy |
| grokkingthesystemdesign.com | Only problem titles (Pastebin, rate limiter, crawler, URL shortener, live comments, notifications) | Public table of contents not exposed, so it adds almost nothing beyond the others |
| User ebook (60 scenario questions) | Production-flavoured edge cases: boundary bursts, cache-DB sync, overspend locking, outbox, webhook idempotency, offline sync, zero-downtime migrations | No foundations; scenario framing only |

Gaps found:
1. **Interview sources barely cover the production-pattern layer.** Outbox, CDC, idempotency keys, cursor pagination, backpressure, and zero-downtime migrations come mostly from the user's ebook and DDIA. That is why the inventory relies on Microsoft's architecture patterns, the AWS Builders' Library, microservices.io, and Stripe for references.
2. **Nobody teaches consistency models at breadth depth.** The primer has three bullet points, and DDIA goes to research depth. The site has room to fill this middle ground (`consistency-models`, `replication-lag-read-your-writes`).
3. **Topics left out on purpose because of the scope rule:** feature flags and rollouts, monitoring and alerting, distributed tracing, disaster-recovery runbooks, autoscaling policy, and service mesh operations. Some of these appear only as go-deeper titles (autoscaling signals, RPO and RTO, service mesh sidecars) so the "know what you don't know" map still shows them.
4. **Security is thin everywhere.** The primer's Security section is a stub. `authn-authz` is the only security topic here. TLS sits inside `http-https`.
5. **Hello Interview's "patterns" and our stages cut along different lines.** HI's patterns (scaling reads, scaling writes, contention) span several of our stages. They work better as cross-links or "path" views than as stages.

---

Link check (2026-12-09): every reference URL was fetched. All returned HTTP 200 except the Cloudflare Learning, Medium (Airbnb) and O'Reilly Radar pages, which return 403 to scripted clients because of bot protection. Those pages exist and load in a browser. AWS docs return 200 even for missing pages, so their page titles were checked by hand. Hello Interview pages marked "locked" in the site navigation load but may be paywalled.

## Unresolved questions

1. Should the breadth path show the 33 advanced topics as locked/greyed cards, or hide them? "Know what you don't know" argues for showing titles.
2. Should multi-region and CRDTs count as core for an audience of product engineers? They are marked advanced here because most interview sources treat them as stretch topics.
3. Should the capstone `scale-to-millions` be the site's opening narrative instead of a case study? Both P and BBG use it as the entry point.
4. Several Hello Interview reference pages are paywalled (db-indexing, numbers-to-know, the patterns pages). They are cited only where a free alternative exists alongside. Confirm whether paywalled links are acceptable.

Status: DONE
Summary: 99 deduplicated topics across 9 teaching stages (66 core, 33 advanced) plus 18 case studies and a capstone, with prerequisites, go-deeper titles and references for each topic, and a source coverage and gap analysis.
