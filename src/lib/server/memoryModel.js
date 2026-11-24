// In-memory stand-in for a Mongoose model, used ONLY in preview mode
// (DATA_MODE=fixtures) and in unit tests. Nothing here touches a database.
// Supports the query/update operators used by this app's API routes.

import { Types } from "mongoose";

const newId = () => new Types.ObjectId().toString();
const idEq = (a, b) => String(a) === String(b);

function matchValue(docVal, cond) {
  if (cond instanceof RegExp) return typeof docVal === "string" && cond.test(docVal);
  if (cond && typeof cond === "object" && !Array.isArray(cond) && !(cond instanceof Date) && !(cond instanceof Types.ObjectId)) {
    return Object.entries(cond).every(([op, v]) => {
      const arr = Array.isArray(docVal);
      if (op === "$in") return v.some((x) => (arr ? docVal.some((d) => idEq(d, x)) : idEq(docVal, x)));
      if (op === "$nin") return !v.some((x) => (arr ? docVal.some((d) => idEq(d, x)) : idEq(docVal, x)));
      if (op === "$ne") return arr ? !docVal.some((d) => idEq(d, v)) : !idEq(docVal ?? null, v ?? null);
      if (op === "$exists") return v ? docVal !== undefined : docVal === undefined;
      if (op === "$type") return v === "string" ? typeof docVal === "string" : typeof docVal === v;
      if (op === "$regex") return new RegExp(v, cond.$options || "").test(String(docVal ?? ""));
      if (op === "$options") return true;
      if (op === "$gt") return docVal > v;
      if (op === "$gte") return docVal >= v;
      if (op === "$lt") return docVal < v;
      if (op === "$lte") return docVal <= v;
      if (op === "$size") return arr && docVal.length === v;
      return false;
    });
  }
  if (Array.isArray(docVal) && !Array.isArray(cond)) return docVal.some((d) => idEq(d, cond));
  if (cond === null) return docVal === null || docVal === undefined;
  return idEq(docVal, cond);
}

export function matches(doc, query = {}) {
  return Object.entries(query || {}).every(([key, cond]) => {
    if (key === "$or") return cond.some((q) => matches(doc, q));
    if (key === "$and") return cond.every((q) => matches(doc, q));
    const val = key.includes(".") ? key.split(".").reduce((o, k) => (o == null ? o : o[k]), doc) : doc[key];
    return matchValue(val, cond);
  });
}

function applyUpdate(doc, update) {
  const ops = Object.keys(update || {}).some((k) => k.startsWith("$")) ? update : { $set: update };
  for (const [k, v] of Object.entries(ops.$set || {})) doc[k] = v;
  for (const [k] of Object.entries(ops.$unset || {})) delete doc[k];
  for (const [k, v] of Object.entries(ops.$inc || {})) doc[k] = (doc[k] || 0) + v;
  for (const [k, v] of Object.entries(ops.$push || {})) doc[k] = [...(doc[k] || []), ...(v?.$each || [v])];
  for (const [k, v] of Object.entries(ops.$addToSet || {})) {
    const list = doc[k] || [];
    for (const item of v?.$each || [v]) if (!list.some((x) => idEq(x, item))) list.push(item);
    doc[k] = list;
  }
  for (const [k, v] of Object.entries(ops.$pull || {})) {
    const values = v && typeof v === "object" && v.$in ? v.$in : [v];
    doc[k] = (doc[k] || []).filter((x) => !values.some((y) => idEq(x, y)));
  }
  doc.updatedAt = new Date();
  return doc;
}

const plain = (d) => (d == null ? d : JSON.parse(JSON.stringify(d)));

class Query {
  constructor(exec, single = false) {
    this.exec = exec;
    this.single = single;
    this._sort = null;
    this._skip = 0;
    this._limit = 0;
    this._lean = false;
  }
  sort(s) {
    if (typeof s === "string") {
      s = Object.fromEntries(s.split(/\s+/).filter(Boolean).map((k) => (k.startsWith("-") ? [k.slice(1), -1] : [k, 1])));
    }
    this._sort = s;
    return this;
  }
  select() { return this; }
  skip(n) { this._skip = n; return this; }
  limit(n) { this._limit = n; return this; }
  populate() { return this; }
  lean() { this._lean = true; return this; }
  run() {
    let r = this.exec();
    if (Array.isArray(r)) {
      if (this._sort) {
        const entries = Object.entries(this._sort);
        r = [...r].sort((a, b) => {
          for (const [k, dir] of entries) {
            let av = a[k] ?? null;
            let bv = b[k] ?? null;
            if (av instanceof Date || bv instanceof Date || /At$/.test(k)) {
              av = av ? new Date(av).getTime() : 0;
              bv = bv ? new Date(bv).getTime() : 0;
            }
            if (av === bv) continue;
            if (av === null) return 1;
            if (bv === null) return -1;
            return (av < bv ? -1 : 1) * (dir < 0 || dir === "desc" ? -1 : 1);
          }
          return 0;
        });
      }
      r = r.slice(this._skip, this._limit ? this._skip + this._limit : undefined);
      if (this.single) r = r[0] || null;
    }
    if (this._lean) return Array.isArray(r) ? r.map(plain) : plain(r);
    return r;
  }
  then(res, rej) {
    return Promise.resolve().then(() => this.run()).then(res, rej);
  }
  catch(rej) {
    return this.then(undefined, rej);
  }
}

/**
 * @param {object} opts
 *   seed: initial documents
 *   schema: optional Mongoose schema (defaults applied to new documents)
 *   beforeSave(doc): optional hook (e.g. slug generation)
 *   store: optional shared array (keeps data across hot reloads)
 */
export function createModel({ seed = [], schema, beforeSave, store } = {}) {
  const docs = store || [];
  if (!store || !store.__seeded) {
    docs.length = 0;
    for (const d of seed) docs.push({ createdAt: new Date(), updatedAt: new Date(), ...plain(d), _id: d._id ? String(d._id) : newId() });
    if (store) Object.defineProperty(store, "__seeded", { value: true, enumerable: false });
  }

  const withDefaults = (data) => {
    const out = { ...data };
    if (schema) {
      for (const [path, type] of Object.entries(schema.paths)) {
        if (path.includes(".") || path === "_id" || path === "__v") continue;
        if (out[path] !== undefined) continue;
        if (type.instance === "Array") out[path] = [];
        else if (type.defaultValue !== undefined) {
          out[path] = typeof type.defaultValue === "function" ? type.defaultValue() : type.defaultValue;
        }
      }
    }
    return out;
  };

  const wrap = (doc) => {
    if (!doc) return null;
    const define = (k, v) => Object.defineProperty(doc, k, { value: v, enumerable: false, configurable: true, writable: true });
    define("save", async () => {
      if (beforeSave) beforeSave(doc, docs);
      doc.updatedAt = new Date();
      if (!docs.includes(doc)) docs.push(doc);
      return doc;
    });
    define("set", (k, v) => {
      if (typeof k === "object") Object.assign(doc, k);
      else doc[k] = v;
      return doc;
    });
    define("get", (k) => doc[k]);
    define("toObject", () => plain(doc));
    define("toJSON", () => ({ ...doc }));
    define("isModified", () => true);
    define("markModified", () => {});
    define("validate", async () => {});
    define("deleteOne", async () => {
      const i = docs.indexOf(doc);
      if (i >= 0) docs.splice(i, 1);
    });
    define("id", String(doc._id));
    return doc;
  };

  const create1 = (data) => {
    const doc = withDefaults({ createdAt: new Date(), updatedAt: new Date(), ...plain(data) });
    doc._id = data?._id ? String(data._id) : newId();
    wrap(doc);
    if (beforeSave) beforeSave(doc, docs);
    docs.push(doc);
    return doc;
  };

  function Model(data = {}) {
    const doc = withDefaults({ createdAt: new Date(), updatedAt: new Date(), ...plain(data) });
    doc._id = data?._id ? String(data._id) : newId();
    return wrap(doc);
  }

  const findIndexById = (id) => docs.findIndex((d) => idEq(d._id, id));

  Object.assign(Model, {
    docs,
    modelName: "Memory",
    find: (q = {}) => new Query(() => docs.filter((d) => matches(d, q)).map(wrap)),
    findOne: (q = {}, _proj, opts) => {
      const query = new Query(() => docs.filter((d) => matches(d, q)).map(wrap), true);
      if (opts?.sort) query.sort(opts.sort);
      return query;
    },
    findById: (id) => new Query(() => (docs.filter((d) => idEq(d._id, id)).map(wrap)), true),
    exists: async (q) => (docs.some((d) => matches(d, q)) ? { _id: docs.find((d) => matches(d, q))._id } : null),
    countDocuments: async (q = {}) => docs.filter((d) => matches(d, q)).length,
    estimatedDocumentCount: async () => docs.length,
    create: async (d) => (Array.isArray(d) ? d.map(create1) : create1(d)),
    insertMany: async (list) => list.map(create1),
    updateMany: async (q, u) => {
      const hit = docs.filter((d) => matches(d, q));
      hit.forEach((d) => applyUpdate(d, u));
      return { acknowledged: true, matchedCount: hit.length, modifiedCount: hit.length };
    },
    updateOne: async (q, u, opts = {}) => {
      let d = docs.find((x) => matches(x, q));
      if (!d && opts.upsert) d = create1({ ...q });
      if (d) applyUpdate(d, u);
      return { acknowledged: true, matchedCount: d ? 1 : 0, modifiedCount: d ? 1 : 0 };
    },
    findOneAndUpdate: (q, u, opts = {}) =>
      new Query(() => {
        let d = docs.find((x) => matches(x, q));
        const before = d ? plain(d) : null;
        if (!d && opts.upsert) d = create1({ ...q });
        if (d) applyUpdate(d, u);
        if (d && beforeSave) beforeSave(d, docs);
        return opts.new === false && before ? before : wrap(d || null);
      }),
    findByIdAndUpdate: (id, u, opts) => Model.findOneAndUpdate({ _id: id }, u, opts),
    deleteOne: async (q) => {
      const i = docs.findIndex((d) => matches(d, q));
      if (i >= 0) docs.splice(i, 1);
      return { deletedCount: i >= 0 ? 1 : 0 };
    },
    deleteMany: async (q) => {
      let n = 0;
      for (let i = docs.length - 1; i >= 0; i--) if (matches(docs[i], q)) { docs.splice(i, 1); n++; }
      return { deletedCount: n };
    },
    findByIdAndDelete: async (id) => {
      const i = findIndexById(id);
      return i >= 0 ? docs.splice(i, 1)[0] : null;
    },
    findOneAndDelete: async (q) => {
      const i = docs.findIndex((d) => matches(d, q));
      return i >= 0 ? docs.splice(i, 1)[0] : null;
    },
    aggregate: async () => [],
    distinct: async (field, q = {}) => [...new Set(docs.filter((d) => matches(d, q)).flatMap((d) => d[field] ?? []))],
  });
  return Model;
}
