let processes = [];

function addProcess() {
  let pid = document.getElementById("pid").value;
  let arrival = parseInt(document.getElementById("arrival").value);
  let burst = parseInt(document.getElementById("burst").value);
  if (pid && !isNaN(arrival) && !isNaN(burst)) {
    processes.push({ pid, arrival, burst });
    let table = document.getElementById("processTable");
    let row = table.insertRow();
    row.insertCell(0).innerText = pid;
    row.insertCell(1).innerText = arrival;
    row.insertCell(2).innerText = burst;
  }
}

function toggleQuantum() {
  document.getElementById("quantumBox").style.display =
    document.getElementById("algo").value === "RR" ? "inline" : "none";
}

function simulate() {
  let algo = document.getElementById("algo").value;
  let gantt = document.getElementById("gantt");
  gantt.innerHTML = "";
  let results = [];
  
  if (algo === "FCFS") {
    processes.sort((a,b)=>a.arrival-b.arrival);
    let time = 0;
    for (let p of processes) {
      if (time < p.arrival) time = p.arrival;
      let start = time;
      time += p.burst;
      let end = time;
      gantt.innerHTML += `<div class='block'>${p.pid}<br>${start}-${end}</div>`;
      let tat = end - p.arrival;
      let wt = tat - p.burst;
      results.push({pid:p.pid, wt, tat});
    }
  }

  else if (algo === "SJF") {
    let completed = 0, time = 0;
    let n = processes.length, done = new Set();
    while (completed < n) {
      let ready = processes.filter(p=>p.arrival <= time && !done.has(p.pid));
      if (ready.length === 0) { time++; continue; }
      ready.sort((a,b)=>a.burst-b.burst);
      let p = ready[0];
      let start = time;
      time += p.burst;
      let end = time;
      gantt.innerHTML += `<div class='block'>${p.pid}<br>${start}-${end}</div>`;
      let tat = end - p.arrival;
      let wt = tat - p.burst;
      results.push({pid:p.pid, wt, tat});
      done.add(p.pid);
      completed++;
    }
  }

  else if (algo === "RR") {
    let quantum = parseInt(document.getElementById("quantum").value);
    let queue = [];
    let time = 0, remaining = {}, done = 0;
    processes.forEach(p => remaining[p.pid] = p.burst);

    while (done < processes.length) {
      processes.filter(p=>p.arrival <= time && !(queue.includes(p)))
               .forEach(p => { if (remaining[p.pid]>0) queue.push(p); });

      if (queue.length === 0) { time++; continue; }
      let current = queue.shift();
      let exec = Math.min(quantum, remaining[current.pid]);
      let start = time;
      time += exec;
      remaining[current.pid] -= exec;
      let end = time;
      gantt.innerHTML += `<div class='block'>${current.pid}<br>${start}-${end}</div>`;
      processes.filter(p=>p.arrival <= time && !(queue.includes(p)))
               .forEach(p => { if (remaining[p.pid]>0) queue.push(p); });

      if (remaining[current.pid] > 0)
        queue.push(current);
      else {
        let tat = end - current.arrival;
        let wt = tat - current.burst;
        results.push({pid: current.pid, wt, tat});
        done++;
      }
    }
  }

  // Display Results
  let resTable = document.getElementById("resultTable");
  resTable.innerHTML = "<tr><th>PID</th><th>Waiting Time</th><th>Turnaround Time</th></tr>";
  let totalWT = 0;
  results.forEach(r => {
    let row = resTable.insertRow();
    row.insertCell(0).innerText = r.pid;
    row.insertCell(1).innerText = r.wt;
    row.insertCell(2).innerText = r.tat;
    totalWT += r.wt;
  });
  document.getElementById("avg").innerText = 
    "Average Waiting Time: " + (totalWT / results.length).toFixed(2);
}

function resetAll() {
  processes = [];
  document.getElementById("processTable").innerHTML =
    "<tr><th>PID</th><th>Arrival</th><th>Burst</th></tr>";
  document.getElementById("resultTable").innerHTML =
    "<tr><th>PID</th><th>Waiting Time</th><th>Turnaround Time</th></tr>";
  document.getElementById("gantt").innerHTML = "";
  document.getElementById("avg").innerText = "";
}