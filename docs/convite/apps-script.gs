// Script da planilha de confirmacoes. Save the date grava em "Respostas"; convite, em "Convite".
const PLANILHA_ID = "ID_DA_PLANILHA"; // trocar pelo id que aparece na URL da planilha
const ABA_CONVITE = "Convite";
const COLUNAS_CONVITE = [
  "Data",
  "ID do Convite",
  "Nome do Convite",
  "Grupo",
  "IDs dos Convidados",
  "Convidados Selecionados",
  "Não Poderá Comparecer",
  "Cerimônia e Festa",
  "Hospedagem Sábado para Domingo",
  "Hospedagem Domingo para Segunda",
  "Origem",
];

function doPost(e) {
  const trava = LockService.getScriptLock();
  try {
    // Duas respostas ao mesmo tempo entram uma de cada vez
    trava.waitLock(20000);
    const data = JSON.parse(e.postData.contents);

    if (data.source === "convite-web") {
      gravarConvite(data);
    } else {
      gravarSaveTheDate(data);
    }
    return responder({ success: true });
  } catch (error) {
    return responder({ success: false, error: String(error) });
  } finally {
    trava.releaseLock();
  }
}

function gravarConvite(data) {
  const intencao = data.attendanceIntent || {};
  prepararAbaConvite().appendRow([
    new Date(),
    texto(data.inviteId),
    texto(data.inviteName),
    texto(data.group),
    texto((data.selectedGuestIds || []).join(", ")),
    texto((data.selectedGuestNames || []).join(", ")),
    intencao.declined ? "X" : "",
    intencao.ceremony ? "X" : "",
    intencao.hotelSaturday ? "X" : "",
    intencao.hotelSunday ? "X" : "",
    "convite-web",
  ]);
}

function gravarSaveTheDate(data) {
  const sheet = SpreadsheetApp.openById(PLANILHA_ID).getSheetByName("Respostas");
  if (!sheet) {
    throw new Error('Aba "Respostas" não encontrada.');
  }
  sheet.appendRow([
    new Date(),
    data.inviteId || "",
    data.inviteName || "",
    data.group || "",
    (data.selectedGuestIds || []).join(", "),
    (data.selectedGuestNames || []).join(", "),
    data.attendanceIntent?.declined ? "X" : "",
    data.attendanceIntent?.ceremony ? "X" : "",
    data.attendanceIntent?.hotelSaturday ? "X" : "",
    data.attendanceIntent?.hotelSunday ? "X" : "",
    data.address || "",
    data.phone || "",
    data.source || "save-the-date-web",
  ]);
}

/** Cria a aba do convite se ainda nao existir. Pode ser executada pelo editor, sem gravar resposta. */
function prepararAbaConvite() {
  const planilha = SpreadsheetApp.openById(PLANILHA_ID);
  let aba = planilha.getSheetByName(ABA_CONVITE);
  if (!aba) {
    aba = planilha.insertSheet(ABA_CONVITE, planilha.getNumSheets());
    aba.appendRow(COLUNAS_CONVITE);
    aba.getRange(1, 1, 1, COLUNAS_CONVITE.length).setFontWeight("bold");
    aba.setFrozenRows(1);
  }
  return aba;
}

/** Impede que um texto enviado pela internet vire formula na planilha. */
function texto(valor) {
  const limpo = String(valor || "");
  return /^[=+\-@]/.test(limpo) ? "'" + limpo : limpo;
}

function responder(corpo) {
  return ContentService.createTextOutput(JSON.stringify(corpo)).setMimeType(ContentService.MimeType.JSON);
}
