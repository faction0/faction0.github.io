const fs = require('fs');

const versionRegex = /^v\d+\.\d+\.\d+[-a-zA-Z0-9]*$/;

function getElapsedSince(dateObj, present = new Date()) {
  const days = Math.floor((present - dateObj) / 86400000);

  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 7) return 'this week';
  if (days < 14) return 'last week';
  if (days < 30) return 'this month';
  if (days < 60) return 'last month';

  const months = Math.floor(days / 30);
  if (months < 12) return `${months} months ago`;
  if (months < 24) return 'a year ago';

  const years = Math.floor(days / 365);
  return `${years} ${years === 1 ? 'year' : 'years'} ago`;
}

function replaceHTMLElem(body, target, rep) {
  const rgx = new RegExp(`(id="${target}"[^>]*>)([^<]*)(<\/.*?>)`, 'g');
  
  return body.replace(rgx, `$1${rep}$3`);
}

async function fetchFallTuiGitHubApi(path) {
  const r = await fetch(`https://api.github.com/repos/faction0/fall-tui${path}`, {
    method: 'GET',
    headers: {
      'accept': 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28'
    }
  });

  if (!r.ok) throw Error(`GitHub API request failed with status ${r.status}`);
  return r.json();
}

// todo-not convinced with how this looks.

async function updatePages() {

  // mpd-local-scrobbler
  // repo: https://codeberg.org/faction/mpd-local-scrobbler

  // need to get:
  // latest stable release version
  // latest stable release date
  // latest dev commit date
  // star count

  console.log("generating new info for mpd-local-scrobbler...");
  var mpdscrobblerinfo = undefined

  {
    let currentTask = "getting latest stable info";
    console.log(currentTask);

    let latestStableInfo = await ( async () => {
      try {
        const r = await fetch('https://codeberg.org/api/v1/repos/faction/mpd-local-scrobbler/releases/latest', {
          method: 'GET',
          headers: {
            'accept': 'application/json'
          }
        });

        const data = await r.text();
        const jobj = JSON.parse(data);

        if (!jobj ||
            !jobj['name'] ||
            !jobj['published_at'])
          throw Error('unacceptable response');
        
        if (!versionRegex.test(jobj['name']))
          throw Error('unacceptable response');

        const date = new Date(jobj['published_at']);

        if (isNaN(date))
          throw Error('unparsable response');

        const elapsedString = getElapsedSince(date);

        return {
          'version': jobj['name'],
          'date': elapsedString,
        };

      } catch (error) {
        console.error(`Error whilst ${currentTask}: `, error);
        process.exit(1);
      }
    })();
    
    console.log('result: ', latestStableInfo)

    // =====

    currentTask = "getting latest dev commit date";
    console.log(currentTask);

    let lastDevDate = await ( async () => {
      try {
        const r = await fetch('https://codeberg.org/api/v1/repos/faction/mpd-local-scrobbler/commits?sha=dev&stat=false&verification=false&files=false&page=1&limit=1', {
          method: 'GET',
          headers: {
            'accept': 'application/json'
          }
        });

        const data = await r.text();
        const jobj = JSON.parse(data);

        if (!Array.isArray(jobj) || !jobj[0] || !jobj[0]["created"])
          throw Error('unacceptable response');

        const date = new Date(jobj[0]["created"]);

        if (isNaN(date))
          throw Error('unparsable response');

        return getElapsedSince(date);

      } catch (error) {
        console.error(`Error whilst ${currentTask}: `, error);
        process.exit(1);
      }
    })();

    console.log(`result: ${lastDevDate}`)

    // =====

    currentTask = "getting repo star count";
    console.log(currentTask);

    let starsCount = await ( async () => {
      try {
        const r = await fetch('https://codeberg.org/api/v1/repos/faction/mpd-local-scrobbler', {
          method: 'GET',
          headers: {
            'accept': 'application/json'
          }
        });

        const data = await r.text();
        const jobj = JSON.parse(data);
        
        if (!jobj || !('stars_count' in jobj))
          throw Error('unacceptable response');

        if (!Number.isInteger(jobj['stars_count']))
          throw Error('unparsable response');

        return jobj['stars_count']

      } catch (error) {
        console.error(`Error whilst ${currentTask}: `, error);
        process.exit(1);
      }
    })();
    
    console.log(`result: ${starsCount}`)
    
    // get all info out of the scope
    mpdscrobblerinfo = {
      'repo-stable': `stable: ${latestStableInfo.version}, released ${latestStableInfo.date}`,
      'repo-dev': `last dev commit made ${lastDevDate}`,
      'repo-stats': (starsCount == 1 ? '1 star' : `${starsCount} stars`)
    }
  }
  
  // Update
  var html = fs.readFileSync('../mpd-local-scrobbler.html', 'utf8');

  html = replaceHTMLElem(html, 'repo-stable', mpdscrobblerinfo["repo-stable"])
  html = replaceHTMLElem(html, 'repo-dev', mpdscrobblerinfo["repo-dev"])
  html = replaceHTMLElem(html, 'repo-stats', mpdscrobblerinfo["repo-stats"])

  fs.writeFileSync('../mpd-local-scrobbler.html', html);

  // mpd-rpc-py
  // repo: https://codeberg.org/faction/mpd-rpc-py

  // need to get:
  // latest dev commit date
  // star count

  console.log("generating new info for mpd-rpc-py...");
  var mpdrpcinfo = undefined

  {
    currentTask = "getting latest dev commit date";
    console.log(currentTask);

    let lastDevDate = await ( async () => {
      try {
        const r = await fetch('https://codeberg.org/api/v1/repos/faction/mpd-rpc-py/commits?sha=dev&stat=false&verification=false&files=false&page=1&limit=1', {
          method: 'GET',
          headers: {
            'accept': 'application/json'
          }
        });

        const data = await r.text();
        const jobj = JSON.parse(data);

        if (!Array.isArray(jobj) || !jobj[0] || !jobj[0]["created"])
          throw Error('unacceptable response');

        const date = new Date(jobj[0]["created"]);

        if (isNaN(date))
          throw Error('unparsable response');

        return getElapsedSince(date);

      } catch (error) {
        console.error(`Error whilst ${currentTask}: `, error);
        process.exit(1);
      }
    })();

    console.log(`result: ${lastDevDate}`)

    // =====

    currentTask = "getting repo star count";
    console.log(currentTask);

    let starsCount = await ( async () => {
      try {
        const r = await fetch('https://codeberg.org/api/v1/repos/faction/mpd-rpc-py', {
          method: 'GET',
          headers: {
            'accept': 'application/json'
          }
        });

        const data = await r.text();
        const jobj = JSON.parse(data);
        
        if (!jobj || !('stars_count' in jobj))
          throw Error('unacceptable response');

        if (!Number.isInteger(jobj['stars_count']))
          throw Error('unparsable response');

        return jobj['stars_count']

      } catch (error) {
        console.error(`Error whilst ${currentTask}: `, error);
        process.exit(1);
      }
    })();
    
    console.log(`result: ${starsCount}`)
    
    // get all info out of the scope
    mpdrpcinfo = {
      'repo-dev': `last dev commit made ${lastDevDate}`,
      'repo-stats': (starsCount == 1 ? '1 star' : `${starsCount} stars`)
    }
  }
  
  // Update
  var html = fs.readFileSync('../mpd-rpc-py.html', 'utf8');

  html = replaceHTMLElem(html, 'repo-dev', mpdrpcinfo["repo-dev"])
  html = replaceHTMLElem(html, 'repo-stats', mpdrpcinfo["repo-stats"])

  fs.writeFileSync('../mpd-rpc-py.html', html);

  // fall-tui
  // repo: https://github.com/faction0/fall-tui

  console.log("generating new info for fall-tui...");
  var fallTuiInfo = undefined

  {
    let currentTask = "getting latest stable info";
    console.log(currentTask);

    let latestStableInfo = await ( async () => {
      try {
        const jobj = await fetchFallTuiGitHubApi('/releases/latest');

        if (!jobj || !jobj['tag_name'] || !jobj['published_at'])
          throw Error('unacceptable response');

        if (!versionRegex.test(jobj['tag_name']))
          throw Error('unacceptable response');

        const date = new Date(jobj['published_at']);

        if (isNaN(date))
          throw Error('unparsable response');

        return {
          'version': jobj['tag_name'],
          'date': getElapsedSince(date),
        };

      } catch (error) {
        console.error(`Error whilst ${currentTask}: `, error);
        process.exit(1);
      }
    })();

    console.log('result: ', latestStableInfo)

    currentTask = "getting latest dev commit date";
    console.log(currentTask);

    let lastDevDate = await ( async () => {
      try {
        const jobj = await fetchFallTuiGitHubApi('/commits?sha=dev&per_page=1');

        if (!Array.isArray(jobj) || !jobj[0] || !jobj[0]['commit'] ||
            !jobj[0]['commit']['committer'] || !jobj[0]['commit']['committer']['date'])
          throw Error('unacceptable response');

        const date = new Date(jobj[0]['commit']['committer']['date']);

        if (isNaN(date))
          throw Error('unparsable response');

        return getElapsedSince(date);

      } catch (error) {
        console.error(`Error whilst ${currentTask}: `, error);
        process.exit(1);
      }
    })();

    console.log(`result: ${lastDevDate}`)

    currentTask = "getting repo star count";
    console.log(currentTask);

    let starsCount = await ( async () => {
      try {
        const jobj = await fetchFallTuiGitHubApi('');

        if (!jobj || !('stargazers_count' in jobj))
          throw Error('unacceptable response');

        if (!Number.isInteger(jobj['stargazers_count']))
          throw Error('unparsable response');

        return jobj['stargazers_count']

      } catch (error) {
        console.error(`Error whilst ${currentTask}: `, error);
        process.exit(1);
      }
    })();

    console.log(`result: ${starsCount}`)

    fallTuiInfo = {
      'repo-stable': `stable: ${latestStableInfo.version}, released ${latestStableInfo.date}`,
      'repo-dev': `last dev commit made ${lastDevDate}`,
      'repo-stats': (starsCount == 1 ? '1 star' : `${starsCount} stars`)
    }
  }

  html = fs.readFileSync('../fall-tui.html', 'utf8');

  html = replaceHTMLElem(html, 'repo-stable', fallTuiInfo['repo-stable'])
  html = replaceHTMLElem(html, 'repo-dev', fallTuiInfo['repo-dev'])
  html = replaceHTMLElem(html, 'repo-stats', fallTuiInfo['repo-stats'])

  fs.writeFileSync('../fall-tui.html', html);
}

if (require.main === module) updatePages();

module.exports = { getElapsedSince };