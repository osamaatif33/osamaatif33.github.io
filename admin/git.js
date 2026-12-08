/* git.js - one atomic commit through the GitHub API (Git Data API).
   Used by the admin dashboard in the browser and by the node test harness,
   so both run exactly the same code. No dependencies. */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.oaGit = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function b64encode(str) {
    var bytes = new TextEncoder().encode(str);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function makeApi(cfg) {
    var doFetch = cfg.fetch || (typeof fetch === 'function' ? fetch.bind(null) : null);
    return function api(path, opts) {
      opts = opts || {};
      var headers = {
        Authorization: 'Bearer ' + cfg.token,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      };
      if (opts.body) headers['Content-Type'] = 'application/json';
      return doFetch('https://api.github.com' + path, {
        method: opts.method || 'GET',
        headers: headers,
        body: opts.body,
        cache: 'no-store'
      }).then(function (res) {
        return res.text().then(function (txt) {
          var data = null;
          try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = { raw: txt }; }
          if (!res.ok) {
            var err = new Error((data && data.message) || ('HTTP ' + res.status));
            err.status = res.status;
            err.data = data;
            throw err;
          }
          return data;
        });
      });
    };
  }

  /* files: [{path, content}] for text, [{path, b64}] for binary. One commit, no force. */
  function commitFiles(cfg, files, message) {
    var api = makeApi(cfg);
    var base = '/repos/' + cfg.owner + '/' + cfg.repo;
    var parentSha;
    return api(base + '/git/ref/heads/' + cfg.branch).then(function (ref) {
      parentSha = ref.object.sha;
      return api(base + '/git/commits/' + parentSha);
    }).then(function (parentCommit) {
      var chain = Promise.resolve([]);
      files.forEach(function (f) {
        chain = chain.then(function (acc) {
          var payload = { content: f.b64 != null ? f.b64 : b64encode(f.content), encoding: 'base64' };
          return api(base + '/git/blobs', { method: 'POST', body: JSON.stringify(payload) }).then(function (blob) {
            acc.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
            return acc;
          });
        });
      });
      return chain.then(function (tree) {
        return api(base + '/git/trees', {
          method: 'POST',
          body: JSON.stringify({ base_tree: parentCommit.tree.sha, tree: tree })
        });
      }).then(function (newTree) {
        return api(base + '/git/commits', {
          method: 'POST',
          body: JSON.stringify({ message: message, tree: newTree.sha, parents: [parentSha] })
        });
      }).then(function (newCommit) {
        return api(base + '/git/refs/heads/' + cfg.branch, {
          method: 'PATCH',
          body: JSON.stringify({ sha: newCommit.sha, force: false })
        }).then(function () {
          return {
            commitSha: newCommit.sha,
            commitUrl: 'https://github.com/' + cfg.owner + '/' + cfg.repo + '/commit/' + newCommit.sha
          };
        });
      });
    });
  }

  return { commitFiles: commitFiles, b64encode: b64encode };
});
