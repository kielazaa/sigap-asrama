<script>
  let { menu, aktif, onPilih, email, nama, onKeluar, children } = $props()
</script>

<div class="kerangka">
  <aside class="sisi">
    <div class="logo">
      <span class="kotak">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      SiGap Asrama
    </div>

    <nav class="menu">
      {#each menu as m (m.id)}
        <button class="item" class:aktif={aktif === m.id} onclick={() => onPilih(m.id)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d={m.ikon} />
          </svg>
          {m.nama}
        </button>
      {/each}
    </nav>

    <div class="profil">
      <span class="avatar">{nama[0]}</span>
      <div class="info">
        <b>{nama}</b>
        <span class="email" title={email}>{email}</span>
      </div>
      <button class="keluar" onclick={onKeluar} aria-label="Keluar" title="Keluar">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </svg>
      </button>
    </div>
  </aside>

  <main class="konten">
    {@render children()}
  </main>
</div>

<style>
  .kerangka {
    display: flex;
    min-height: 100vh;
    background: var(--latar);
  }
  .sisi {
    width: 250px;
    flex-shrink: 0;
    background: #fff;
    border-right: 1px solid var(--garis);
    padding: 24px 16px;
    display: flex;
    flex-direction: column;
    gap: 28px;
    position: sticky;
    top: 0;
    height: 100vh;
  }
  .logo {
    display: flex;
    align-items: center;
    gap: 10px;
    font-weight: 800;
    font-size: 19px;
    padding: 0 6px;
  }
  .kotak {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    background: var(--gradasi);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .menu {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 44px;
    padding: 10px 14px;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: var(--teks-redup);
    font-weight: 600;
    text-align: left;
  }
  .item:hover {
    background: var(--latar);
  }
  .item.aktif {
    background: #e8f1ff;
    color: var(--biru);
  }
  .profil {
    margin-top: auto;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px;
    border-radius: 12px;
    background: var(--latar);
  }
  .avatar {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: var(--gradasi);
    color: #fff;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .info {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
    font-size: 13px;
  }
  .email {
    color: var(--teks-redup);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .keluar {
    width: 36px;
    height: 36px;
    padding: 0;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--teks-redup);
  }
  .konten {
    flex: 1;
    min-width: 0;
    padding: 32px 36px;
  }

  @media (max-width: 800px) {
    .kerangka {
      flex-direction: column;
    }
    .sisi {
      width: 100%;
      height: auto;
      position: static;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-right: 0;
      border-bottom: 1px solid var(--garis);
    }
    .menu {
      order: 3;
      flex-direction: row;
      width: 100%;
      overflow-x: auto;
    }
    .item {
      width: auto;
      white-space: nowrap;
    }
    .profil {
      margin: 0 0 0 auto;
      padding: 6px 10px;
    }
    .info {
      display: none;
    }
    .konten {
      padding: 20px 16px;
    }
  }
</style>